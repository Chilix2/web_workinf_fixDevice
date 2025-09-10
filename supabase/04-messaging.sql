-- =====================================================
-- 04-MESSAGING.SQL
-- =====================================================
-- Messaging System: Direct messages, chat threads, and notifications
-- Dependencies: 01-core-users.sql (profiles table)
-- Run Order: 4th (after stories system)

-- =====================================================
-- TABLES
-- =====================================================

-- Chat threads (conversations between users)
CREATE TABLE IF NOT EXISTS public.chat_threads (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  thread_type TEXT CHECK (thread_type IN ('direct', 'group', 'support')) DEFAULT 'direct',
  name TEXT, -- For group chats
  description TEXT, -- For group chats
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_message_at TIMESTAMPTZ DEFAULT NOW()
);

-- Thread participants
CREATE TABLE IF NOT EXISTS public.thread_participants (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  thread_id UUID NOT NULL REFERENCES public.chat_threads(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('member', 'admin', 'moderator')) DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  left_at TIMESTAMPTZ, -- For when users leave group chats
  UNIQUE(thread_id, user_id)
);

-- Messages
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  thread_id UUID NOT NULL REFERENCES public.chat_threads(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Content
  content TEXT NOT NULL,
  message_type TEXT CHECK (message_type IN ('text', 'image', 'video', 'audio', 'file', 'system')) DEFAULT 'text',
  media_url TEXT, -- For media messages
  media_metadata JSONB, -- For media file info
  
  -- Message status
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMPTZ,
  is_deleted BOOLEAN DEFAULT false,
  deleted_at TIMESTAMPTZ,
  
  -- Reactions
  reactions JSONB DEFAULT '{}', -- Emoji reactions from users
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Message reads (tracking who has read messages)
CREATE TABLE IF NOT EXISTS public.message_reads (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(message_id, user_id)
);

-- Message reactions (detailed reaction tracking)
CREATE TABLE IF NOT EXISTS public.message_reactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(message_id, user_id, emoji)
);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to create a direct message thread between two users
CREATE OR REPLACE FUNCTION create_direct_thread(user1_id UUID, user2_id UUID)
RETURNS UUID AS $$
DECLARE
  thread_id UUID;
BEGIN
  -- Check if thread already exists
  SELECT ct.id INTO thread_id
  FROM chat_threads ct
  JOIN thread_participants tp1 ON ct.id = tp1.thread_id
  JOIN thread_participants tp2 ON ct.id = tp2.thread_id
  WHERE ct.thread_type = 'direct'
    AND tp1.user_id = user1_id
    AND tp2.user_id = user2_id
    AND tp1.left_at IS NULL
    AND tp2.left_at IS NULL;
  
  -- If thread exists, return it
  IF thread_id IS NOT NULL THEN
    RETURN thread_id;
  END IF;
  
  -- Create new thread
  INSERT INTO chat_threads (thread_type, created_by)
  VALUES ('direct', user1_id)
  RETURNING id INTO thread_id;
  
  -- Add participants
  INSERT INTO thread_participants (thread_id, user_id)
  VALUES (thread_id, user1_id), (thread_id, user2_id);
  
  RETURN thread_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get unread message count for a user
CREATE OR REPLACE FUNCTION get_unread_count(user_id UUID)
RETURNS TABLE (
  thread_id UUID,
  unread_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    m.thread_id,
    COUNT(*) as unread_count
  FROM messages m
  JOIN thread_participants tp ON m.thread_id = tp.thread_id
  LEFT JOIN message_reads mr ON m.id = mr.message_id AND mr.user_id = user_id
  WHERE tp.user_id = user_id
    AND tp.left_at IS NULL
    AND m.sender_id != user_id
    AND m.is_deleted = false
    AND mr.id IS NULL
  GROUP BY m.thread_id;
END;
$$ LANGUAGE plpgsql;

-- Function to mark messages as read
CREATE OR REPLACE FUNCTION mark_messages_read(thread_id UUID, user_id UUID)
RETURNS void AS $$
BEGIN
  INSERT INTO message_reads (message_id, user_id)
  SELECT m.id, user_id
  FROM messages m
  WHERE m.thread_id = thread_id
    AND m.sender_id != user_id
    AND m.is_deleted = false
    AND NOT EXISTS (
      SELECT 1 FROM message_reads mr 
      WHERE mr.message_id = m.id AND mr.user_id = user_id
    );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update thread's last_message_at
CREATE OR REPLACE FUNCTION update_thread_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE chat_threads 
  SET last_message_at = NEW.created_at,
      updated_at = NEW.created_at
  WHERE id = NEW.thread_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_thread_last_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_thread_last_message();

-- Trigger to update message timestamps
CREATE TRIGGER update_messages_updated_at
  BEFORE UPDATE ON messages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_threads_updated_at
  BEFORE UPDATE ON chat_threads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INDEXES
-- =====================================================

-- Chat threads indexes
CREATE INDEX IF NOT EXISTS idx_chat_threads_created_by ON chat_threads(created_by);
CREATE INDEX IF NOT EXISTS idx_chat_threads_last_message_at ON chat_threads(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_threads_thread_type ON chat_threads(thread_type);

-- Thread participants indexes
CREATE INDEX IF NOT EXISTS idx_thread_participants_thread_id ON thread_participants(thread_id);
CREATE INDEX IF NOT EXISTS idx_thread_participants_user_id ON thread_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_thread_participants_left_at ON thread_participants(left_at);

-- Messages indexes
CREATE INDEX IF NOT EXISTS idx_messages_thread_id ON messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_is_deleted ON messages(is_deleted);

-- Message reads indexes
CREATE INDEX IF NOT EXISTS idx_message_reads_message_id ON message_reads(message_id);
CREATE INDEX IF NOT EXISTS idx_message_reads_user_id ON message_reads(user_id);
CREATE INDEX IF NOT EXISTS idx_message_reads_read_at ON message_reads(read_at);

-- Message reactions indexes
CREATE INDEX IF NOT EXISTS idx_message_reactions_message_id ON message_reactions(message_id);
CREATE INDEX IF NOT EXISTS idx_message_reactions_user_id ON message_reactions(user_id);

-- =====================================================
-- RLS POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE thread_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- CHAT THREADS RLS POLICIES
-- =====================================================

-- Users can view threads they participate in
CREATE POLICY "Users can view participating threads"
  ON chat_threads FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM thread_participants tp
      WHERE tp.thread_id = chat_threads.id
        AND tp.user_id = auth.uid()
        AND tp.left_at IS NULL
    )
  );

-- Users can create threads
CREATE POLICY "Users can create threads"
  ON chat_threads FOR INSERT
  WITH CHECK (auth.uid() = created_by);

-- Users can update threads they created
CREATE POLICY "Users can update own threads"
  ON chat_threads FOR UPDATE
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Users can delete threads they created
CREATE POLICY "Users can delete own threads"
  ON chat_threads FOR DELETE
  USING (auth.uid() = created_by);

-- =====================================================
-- THREAD PARTICIPANTS RLS POLICIES
-- =====================================================

-- Users can view participants in their threads
CREATE POLICY "Users can view thread participants"
  ON thread_participants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM thread_participants tp
      WHERE tp.thread_id = thread_participants.thread_id
        AND tp.user_id = auth.uid()
        AND tp.left_at IS NULL
    )
  );

-- Users can add participants to their threads
CREATE POLICY "Users can add participants"
  ON thread_participants FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM chat_threads ct
      WHERE ct.id = thread_participants.thread_id
        AND ct.created_by = auth.uid()
    )
  );

-- Users can update their own participation
CREATE POLICY "Users can update own participation"
  ON thread_participants FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can leave threads
CREATE POLICY "Users can leave threads"
  ON thread_participants FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- MESSAGES RLS POLICIES
-- =====================================================

-- Users can view messages in their threads
CREATE POLICY "Users can view thread messages"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM thread_participants tp
      WHERE tp.thread_id = messages.thread_id
        AND tp.user_id = auth.uid()
        AND tp.left_at IS NULL
    )
  );

-- Users can send messages to their threads
CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM thread_participants tp
      WHERE tp.thread_id = messages.thread_id
        AND tp.user_id = auth.uid()
        AND tp.left_at IS NULL
    )
  );

-- Users can update their own messages
CREATE POLICY "Users can update own messages"
  ON messages FOR UPDATE
  USING (auth.uid() = sender_id)
  WITH CHECK (auth.uid() = sender_id);

-- Users can delete their own messages
CREATE POLICY "Users can delete own messages"
  ON messages FOR DELETE
  USING (auth.uid() = sender_id);

-- =====================================================
-- MESSAGE READS RLS POLICIES
-- =====================================================

-- Users can view message reads in their threads
CREATE POLICY "Users can view message reads"
  ON message_reads FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM thread_participants tp
      JOIN messages m ON m.thread_id = tp.thread_id
      WHERE m.id = message_reads.message_id
        AND tp.user_id = auth.uid()
        AND tp.left_at IS NULL
    )
  );

-- Users can mark messages as read
CREATE POLICY "Users can mark messages read"
  ON message_reads FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM thread_participants tp
      JOIN messages m ON m.thread_id = tp.thread_id
      WHERE m.id = message_reads.message_id
        AND tp.user_id = auth.uid()
        AND tp.left_at IS NULL
    )
  );

-- Users can update their own message reads
CREATE POLICY "Users can update own message reads"
  ON message_reads FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =====================================================
-- MESSAGE REACTIONS RLS POLICIES
-- =====================================================

-- Users can view reactions in their threads
CREATE POLICY "Users can view message reactions"
  ON message_reactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM thread_participants tp
      JOIN messages m ON m.thread_id = tp.thread_id
      WHERE m.id = message_reactions.message_id
        AND tp.user_id = auth.uid()
        AND tp.left_at IS NULL
    )
  );

-- Users can react to messages in their threads
CREATE POLICY "Users can react to messages"
  ON message_reactions FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM thread_participants tp
      JOIN messages m ON m.thread_id = tp.thread_id
      WHERE m.id = message_reactions.message_id
        AND tp.user_id = auth.uid()
        AND tp.left_at IS NULL
    )
  );

-- Users can update their own reactions
CREATE POLICY "Users can update own reactions"
  ON message_reactions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own reactions
CREATE POLICY "Users can delete own reactions"
  ON message_reactions FOR DELETE
  USING (auth.uid() = user_id);

