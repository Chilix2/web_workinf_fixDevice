# 🏗️ Modular Supabase Schema for Designers Design

## 📋 Overview

This modular schema breaks down the complete Instagram/TikTok-style fashion social app database into **8 focused, manageable files**. Each file is self-contained with clear dependencies and can be run independently.

## 🎯 Benefits of Modular Approach

- **🔧 Easy Maintenance**: Find and fix issues quickly
- **📈 Scalable**: Add new features without touching existing ones  
- **👥 Team Collaboration**: Different developers can work on different modules
- **🔄 Version Control**: Track changes per feature
- **🧪 Testing**: Test each module independently
- **📚 Documentation**: Each file is self-documenting

## 📁 File Structure

```
supabase/
├── 01-core-users.sql          # Foundation: User profiles & auth
├── 02-social-features.sql     # Social Core: Posts, likes, comments
├── 03-stories-system.sql      # Stories: Instagram-style stories
├── 04-messaging.sql          # Messaging: Direct messages & chat
├── 05-ecommerce.sql          # E-commerce: Products, cart, orders
├── 06-notifications.sql      # Notifications: Alerts & challenges
├── 07-analytics.sql          # Analytics: Business intelligence
├── 08-super-votes.sql        # Advanced: AI recommendations
└── README-MODULAR-SCHEMA.md  # This file
```

## 🚀 Installation Order

**IMPORTANT**: Run files in this exact order to avoid dependency issues:

1. **`01-core-users.sql`** - Foundation (no dependencies)
2. **`02-social-features.sql`** - Depends on profiles table
3. **`03-stories-system.sql`** - Depends on profiles table
4. **`04-messaging.sql`** - Depends on profiles table
5. **`05-ecommerce.sql`** - Depends on profiles table
6. **`06-notifications.sql`** - Depends on profiles table
7. **`07-analytics.sql`** - Depends on profiles table
8. **`08-super-votes.sql`** - Depends on profiles and posts tables

## 📊 What Each Module Contains

### 01-core-users.sql
**Purpose**: Foundation user management
- `profiles` table (extends auth.users)
- `mandatory_sizes` table + seed data
- Auto-create profile trigger
- Basic RLS policies
- Avatar storage bucket

### 02-social-features.sql
**Purpose**: Core social functionality
- `follows`, `blocks`, `posts`, `likes`, `comments`, `saves`
- `collections` for organizing saves
- Profile/post stats triggers
- Social RLS policies

### 03-stories-system.sql
**Purpose**: Instagram-style stories
- `stories`, `story_views`, `story_replies`, `story_reactions`
- `story_creator_mutes` for user preferences
- Story feed function
- Stories storage bucket

### 04-messaging.sql
**Purpose**: Direct messaging system
- `chat_threads`, `thread_participants`, `messages`
- `message_reads`, `message_reactions`
- Direct thread creation function
- Message tracking functions

### 05-ecommerce.sql
**Purpose**: Shopping functionality
- `products`, `cart_items`, `orders`, `order_items`
- Order number generation
- Product performance tracking
- E-commerce RLS policies

### 06-notifications.sql
**Purpose**: User alerts and challenges
- `notifications`, `challenges`, `challenge_entries`, `challenge_votes`
- Notification creation function
- Challenge stats triggers
- Challenge media storage

### 07-analytics.sql
**Purpose**: Business intelligence
- `analytics_events`, `daily_metrics`, `product_performance`, `user_ltv`
- Event tracking functions
- User engagement scoring
- Reporting views

### 08-super-votes.sql
**Purpose**: Advanced features and AI
- `super_votes`, `vote_sequences`, `user_taste_profiles`
- `item_features`, `interaction_events`, `search_events`
- AI recommendation functions
- A/B testing system

## 🔧 How to Install

### Option 1: Run All Modules (Recommended)
```sql
-- In Supabase SQL Editor, run each file in order:
-- 1. Copy and paste 01-core-users.sql
-- 2. Copy and paste 02-social-features.sql
-- 3. Continue through 08-super-votes.sql
```

### Option 2: Run Individual Modules
```sql
-- If you only need specific features:
-- For basic auth: Run 01-core-users.sql
-- For social features: Run 01 + 02
-- For stories: Run 01 + 03
-- For messaging: Run 01 + 04
-- For e-commerce: Run 01 + 05
-- For notifications: Run 01 + 06
-- For analytics: Run 01 + 07
-- For AI features: Run 01 + 02 + 08
```

## 🛡️ Security Features

Each module includes:
- **Row Level Security (RLS)** on all tables
- **Granular policies** for different user types
- **Admin-only access** for sensitive data
- **User isolation** for personal data

## 📈 Performance Optimizations

Each module includes:
- **Strategic indexes** for common queries
- **Denormalized stats** for fast reads
- **Trigger-based updates** for consistency
- **Vector indexes** for AI features (in 08-super-votes.sql)

## 🔄 Maintenance

### Adding New Features
1. Create a new `.sql` file
2. Follow the naming convention: `09-feature-name.sql`
3. Document dependencies clearly
4. Update this README

### Updating Existing Features
1. Modify the specific module file
2. Test the changes independently
3. Update version control
4. Document changes

### Troubleshooting
- **Dependency errors**: Check run order
- **RLS issues**: Verify user permissions
- **Performance issues**: Check indexes
- **Data consistency**: Verify triggers

## 🧪 Testing

### Module Testing
```sql
-- Test each module independently:
-- 1. Run the module SQL
-- 2. Verify tables exist: \dt
-- 3. Test RLS policies
-- 4. Verify functions work
-- 5. Check triggers fire correctly
```

### Integration Testing
```sql
-- Test module interactions:
-- 1. Create a user (01)
-- 2. Create a post (02)
-- 3. Add a story (03)
-- 4. Send a message (04)
-- 5. Create an order (05)
-- 6. Check analytics (07)
```

## 📚 API Integration

### Frontend Integration
```typescript
// Example: Using the modular schema
import { supabase } from './lib/supabase'

// Core users (01)
const { data: profile } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', user.id)
  .single()

// Social features (02)
const { data: posts } = await supabase
  .from('posts')
  .select('*, profiles(*)')
  .order('created_at', { ascending: false })

// Stories (03)
const { data: stories } = await supabase
  .rpc('get_user_story_feed', { user_id: user.id })

// Messaging (04)
const { data: threads } = await supabase
  .from('chat_threads')
  .select('*, thread_participants(*)')
```

### Edge Functions
```typescript
// Example: Analytics tracking
export async function trackEvent(eventName: string, properties: any) {
  const { data, error } = await supabase
    .rpc('track_event', {
      event_name: eventName,
      event_properties: properties
    })
  return { data, error }
}
```

## 🚨 Important Notes

### Dependencies
- **01-core-users.sql** must be run first
- **02-social-features.sql** depends on profiles table
- **08-super-votes.sql** depends on posts table
- Vector extension required for AI features

### Extensions Required
```sql
-- These are included in the modules:
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "vector";
```

### Storage Buckets
Each module creates necessary storage buckets:
- `avatars` (01)
- `stories` (03)
- `products` (05)
- `challenges` (06)

## 🔮 Future Enhancements

### Planned Modules
- **09-admin-dashboard.sql** - Admin management
- **10-manufacturer-portal.sql** - Manufacturer features
- **11-ai-chat.sql** - AI customer support
- **12-business-intelligence.sql** - Advanced analytics

### Migration Strategy
- Each new module follows the same pattern
- Clear dependency documentation
- Backward compatibility maintained
- Version control for schema changes

## 📞 Support

For questions or issues:
1. Check the module-specific comments in each SQL file
2. Verify dependencies are met
3. Test with minimal data first
4. Check Supabase logs for errors

---

**🎯 This modular approach makes your database scalable, maintainable, and developer-friendly!**

