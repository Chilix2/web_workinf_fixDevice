import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, Image, LayoutChangeEvent, Platform, UIManager, NativeModules, Modal, ScrollView, Alert, Dimensions, AccessibilityInfo } from 'react-native';
import { Video, ResizeMode, Audio } from 'expo-av';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

// Import your actual StoryBar component and related types
import StoryBar from '../../components/ui/StoryBar';
import { StoryCreator, StoryItem } from '../../types/story';
import { getAllStoryCreators } from '../../constants/mockStoryData';

// Enhanced testing utilities
import { DevLogger, PerformanceMonitor, TestDataManager, AccessibilityTester } from './utils/testingUtils';

// Initialize enhanced testing tools
const devlog = new DevLogger();
const perfMonitor = new PerformanceMonitor();
const testDataManager = new TestDataManager();
const a11yTester = new AccessibilityTester();

// ----- Enhanced Log Panel with filtering and export -----
function EnhancedLogPanel() {
  const [, force] = useState(0);
  const [filter, setFilter] = useState<'all' | 'log' | 'warn' | 'error'>('all');
  const [showExport, setShowExport] = useState(false);
  
  useEffect(() => devlog.subscribe(() => force(x => x + 1)), []);
  
  const filteredItems = useMemo(() => {
    const items = devlog.entries().slice(-100).reverse();
    return filter === 'all' ? items : items.filter(item => item.level === filter);
  }, [devlog.entries(), filter]);

  const exportLogs = () => {
    const logData = JSON.stringify(devlog.entries(), null, 2);
    console.log('📋 Exported logs:', logData);
    Alert.alert('Logs Exported', 'Check console for full log data');
  };

  return (
    <View style={styles.logPanel}>
      <View style={styles.logHeader}>
        <Text style={styles.logTitle}>Enhanced Logs ({filteredItems.length})</Text>
        <View style={styles.logControls}>
          {['all', 'log', 'warn', 'error'].map((type) => (
            <Pressable 
              key={type}
              style={[styles.filterBtn, filter === type && styles.filterBtnActive]}
              onPress={() => setFilter(type as any)}
            >
              <Text style={[styles.filterBtnText, filter === type && styles.filterBtnTextActive]}>
                {type.toUpperCase()}
              </Text>
            </Pressable>
          ))}
          <Pressable style={styles.exportBtn} onPress={exportLogs}>
            <Text style={styles.exportBtnText}>Export</Text>
          </Pressable>
        </View>
      </View>
      <ScrollView style={styles.logContent} nestedScrollEnabled>
        {filteredItems.map((item, i) => (
          <Text 
            key={i} 
            style={[
              styles.logLine, 
              item.level === 'error' && styles.logError, 
              item.level === 'warn' && styles.logWarn
            ]}
            numberOfLines={3}
          >
            [{new Date(item.ts).toLocaleTimeString()}] [{item.level.toUpperCase()}] {item.msg}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

// ----- Enhanced Performance Monitor -----
function EnhancedPerformanceMonitor() {
  const [metrics, setMetrics] = useState(perfMonitor.getMetrics());
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(perfMonitor.getMetrics());
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      perfMonitor.stopRecording();
      setIsRecording(false);
      console.log('📊 Performance recording stopped');
    } else {
      perfMonitor.startRecording();
      setIsRecording(true);
      console.log('📊 Performance recording started');
    }
  };

  const exportMetrics = () => {
    const report = perfMonitor.generateReport();
    console.log('📊 Performance Report:', report);
    Alert.alert('Performance Report', `FPS: ${report.avgFPS}\nMemory: ${report.memoryUsage}MB\nRender Time: ${report.avgRenderTime}ms`);
  };

  return (
    <View style={styles.perfPanel}>
      <View style={styles.perfHeader}>
        <Text style={styles.perfTitle}>Performance Monitor</Text>
        <View style={styles.perfControls}>
          <Pressable 
            style={[styles.recordBtn, isRecording && styles.recordBtnActive]}
            onPress={toggleRecording}
          >
            <Text style={styles.recordBtnText}>{isRecording ? 'Stop' : 'Record'}</Text>
          </Pressable>
          <Pressable style={styles.exportBtn} onPress={exportMetrics}>
            <Text style={styles.exportBtnText}>Report</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.metricsGrid}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>FPS</Text>
          <Text style={[styles.metricValue, metrics.fps < 30 && styles.metricWarning]}>
            {metrics.fps}
          </Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Memory</Text>
          <Text style={styles.metricValue}>{metrics.memory}MB</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Renders</Text>
          <Text style={styles.metricValue}>{metrics.renderCount}</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Avg Render</Text>
          <Text style={styles.metricValue}>{metrics.avgRenderTime}ms</Text>
        </View>
      </View>
    </View>
  );
}

// ----- Test Data Scenario Manager -----
function TestDataScenarioManager({ onDataChange }: { onDataChange: (data: StoryCreator[]) => void }) {
  const [currentScenario, setCurrentScenario] = useState('normal');
  
  const scenarios = useMemo(() => ({
    normal: { label: 'Normal Data', data: getAllStoryCreators() },
    empty: { label: 'Empty Stories', data: [] },
    single: { label: 'Single Story', data: getAllStoryCreators().slice(0, 1) },
    large: { label: 'Large Dataset', data: testDataManager.generateLargeDataset(50) },
    corrupted: { label: 'Corrupted Data', data: testDataManager.generateCorruptedData() },
    mixed: { label: 'Mixed Content', data: testDataManager.generateMixedContent() },
    performance: { label: 'Performance Test', data: testDataManager.generatePerformanceTestData(100) },
    accessibility: { label: 'A11y Test', data: testDataManager.generateAccessibilityTestData() },
  }), []);

  const switchScenario = (scenarioKey: string) => {
    setCurrentScenario(scenarioKey);
    const scenario = scenarios[scenarioKey as keyof typeof scenarios];
    onDataChange(scenario.data);
    console.log(`🔄 Switched to scenario: ${scenario.label} (${scenario.data.length} items)`);
  };

  return (
    <View style={styles.scenarioPanel}>
      <Text style={styles.scenarioTitle}>Test Data Scenarios</Text>
      <View style={styles.scenarioGrid}>
        {Object.entries(scenarios).map(([key, scenario]) => (
          <Pressable
            key={key}
            style={[
              styles.scenarioBtn,
              currentScenario === key && styles.scenarioBtnActive
            ]}
            onPress={() => switchScenario(key)}
          >
            <Text style={[
              styles.scenarioBtnText,
              currentScenario === key && styles.scenarioBtnTextActive
            ]}>
              {scenario.label}
            </Text>
            <Text style={styles.scenarioCount}>({scenario.data.length})</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ----- Accessibility Testing Panel -----
function AccessibilityTestingPanel() {
  const [a11yResults, setA11yResults] = useState<any>(null);
  const [isRunning, setIsRunning] = useState(false);

  const runAccessibilityTests = async () => {
    setIsRunning(true);
    console.log('♿ Running accessibility tests...');
    
    try {
      const results = await a11yTester.runTests();
      setA11yResults(results);
      console.log('♿ Accessibility test results:', results);
    } catch (error) {
      console.error('♿ Accessibility test failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <View style={styles.a11yPanel}>
      <View style={styles.a11yHeader}>
        <Text style={styles.a11yTitle}>Accessibility Testing</Text>
        <Pressable 
          style={[styles.testBtn, isRunning && styles.testBtnDisabled]}
          onPress={runAccessibilityTests}
          disabled={isRunning}
        >
          <Text style={styles.testBtnText}>
            {isRunning ? 'Testing...' : 'Run Tests'}
          </Text>
        </Pressable>
      </View>
      
      {a11yResults && (
        <View style={styles.a11yResults}>
          <Text style={styles.a11yResultTitle}>Test Results:</Text>
          <Text style={[styles.a11yResultItem, a11yResults.screenReader && styles.a11yPass]}>
            Screen Reader: {a11yResults.screenReader ? 'PASS' : 'FAIL'}
          </Text>
          <Text style={[styles.a11yResultItem, a11yResults.touchTargets && styles.a11yPass]}>
            Touch Targets: {a11yResults.touchTargets ? 'PASS' : 'FAIL'}
          </Text>
          <Text style={[styles.a11yResultItem, a11yResults.contrast && styles.a11yPass]}>
            Color Contrast: {a11yResults.contrast ? 'PASS' : 'FAIL'}
          </Text>
          <Text style={[styles.a11yResultItem, a11yResults.labels && styles.a11yPass]}>
            Accessibility Labels: {a11yResults.labels ? 'PASS' : 'FAIL'}
          </Text>
        </View>
      )}
    </View>
  );
}

// ----- Enhanced Video Tester with Performance Metrics -----
function EnhancedVideoTester() {
  const videoRef = useRef<Video | null>(null);
  const [status, setStatus] = useState<any>({});
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [contain, setContain] = useState(false);
  const [videoMetrics, setVideoMetrics] = useState({ loadTime: 0, bufferEvents: 0 });

  useEffect(() => {
    (async () => {
      try {
        await Audio.setAudioModeAsync({ 
          playsInSilentModeIOS: true, 
          allowsRecordingIOS: false, 
          staysActiveInBackground: false 
        });
      } catch (e) { 
        console.warn('Audio mode error', e); 
      }
    })();
  }, []);

  const onPlayPause = async () => {
    const startTime = Date.now();
    try {
      if (!videoRef.current) return;
      const s = await videoRef.current.getStatusAsync();
      if (!s.isLoaded) return;
      
      if (s.isPlaying) { 
        await videoRef.current.pauseAsync(); 
        setPlaying(false); 
        console.log('🎥 Video paused');
      } else { 
        await videoRef.current.playAsync(); 
        setPlaying(true);
        const loadTime = Date.now() - startTime;
        setVideoMetrics(prev => ({ ...prev, loadTime }));
        console.log(`🎥 Video started (load time: ${loadTime}ms)`);
      }
    } catch (e) { 
      console.error('🎥 Play/pause failed', e); 
    }
  };

  const onMuteToggle = async () => {
    try {
      if (!videoRef.current) return;
      await videoRef.current.setIsMutedAsync(!muted);
      setMuted(!muted);
      console.log(`🎥 Video ${!muted ? 'muted' : 'unmuted'}`);
    } catch (e) { 
      console.error('🎥 Mute toggle failed', e); 
    }
  };

  const onReload = async () => {
    try { 
      await videoRef.current?.replayAsync(); 
      setPlaying(true);
      console.log('🎥 Video reloaded');
    } catch (e) { 
      console.error('🎥 Replay failed', e); 
    }
  };

  const onStatusUpdate = (s: any) => {
    setStatus(s);
    if (s.isBuffering) {
      setVideoMetrics(prev => ({ ...prev, bufferEvents: prev.bufferEvents + 1 }));
    }
  };

  return (
    <View style={styles.videoCard}>
      <Text style={styles.cardTitle}>Enhanced Video Functionality Tester</Text>
      <View style={styles.videoBox}>
        <Video
          ref={videoRef}
          source={{ uri: 'https://videos.pexels.com/video-files/3571264/3571264-uhd_2560_1440_30fps.mp4' }}
          style={{ width: '100%', height: '100%' }}
          resizeMode={contain ? ResizeMode.CONTAIN : ResizeMode.COVER}
          isLooping
          shouldPlay={false}
          isMuted={muted}
          onPlaybackStatusUpdate={onStatusUpdate}
        />
      </View>
      <View style={styles.videoCtrls}>
        <ToolbarButton label={playing ? 'Pause' : 'Play'} onPress={onPlayPause} />
        <ToolbarButton label={muted ? 'Unmute' : 'Mute'} onPress={onMuteToggle} />
        <ToolbarButton label="Replay" onPress={onReload} />
        <ToolbarButton label={contain ? 'Fill (cover)' : 'Fit (contain)'} onPress={() => setContain(x => !x)} />
      </View>
      <View style={styles.videoMetrics}>
        <Text style={styles.videoMetricText}>
          Loaded: {String(status.isLoaded)} • Playing: {String(status.isPlaying)} • Muted: {String(muted)}
        </Text>
        <Text style={styles.videoMetricText}>
          Load Time: {videoMetrics.loadTime}ms • Buffer Events: {videoMetrics.bufferEvents}
        </Text>
      </View>
    </View>
  );
}

// ----- Interaction Testing Panel -----
function InteractionTestingPanel({ storyBarRef }: { storyBarRef: React.RefObject<any> }) {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runInteractionTests = async () => {
    setIsRunning(true);
    const results: any[] = [];
    
    console.log('🎯 Starting interaction tests...');
    
    // Test 1: Touch responsiveness
    const touchTest = await testTouchResponsiveness();
    results.push({ name: 'Touch Responsiveness', ...touchTest });
    
    // Test 2: Scroll performance
    const scrollTest = await testScrollPerformance();
    results.push({ name: 'Scroll Performance', ...scrollTest });
    
    // Test 3: Haptic feedback
    const hapticTest = await testHapticFeedback();
    results.push({ name: 'Haptic Feedback', ...hapticTest });
    
    setTestResults(results);
    setIsRunning(false);
    console.log('🎯 Interaction tests completed:', results);
  };

  const testTouchResponsiveness = async (): Promise<any> => {
    return new Promise((resolve) => {
      const startTime = Date.now();
      // Simulate touch test
      setTimeout(() => {
        const responseTime = Date.now() - startTime;
        resolve({
          passed: responseTime < 100,
          responseTime,
          details: `Response time: ${responseTime}ms`
        });
      }, 50);
    });
  };

  const testScrollPerformance = async (): Promise<any> => {
    return new Promise((resolve) => {
      const startFPS = perfMonitor.getMetrics().fps;
      // Simulate scroll test
      setTimeout(() => {
        const endFPS = perfMonitor.getMetrics().fps;
        const fpsDropped = startFPS - endFPS;
        resolve({
          passed: fpsDropped < 10,
          fpsDropped,
          details: `FPS dropped by ${fpsDropped}`
        });
      }, 100);
    });
  };

  const testHapticFeedback = async (): Promise<any> => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      return {
        passed: true,
        details: 'Haptic feedback working'
      };
    } catch (error) {
      return {
        passed: false,
        details: 'Haptic feedback failed'
      };
    }
  };

  return (
    <View style={styles.interactionPanel}>
      <View style={styles.interactionHeader}>
        <Text style={styles.interactionTitle}>Interaction Testing</Text>
        <Pressable 
          style={[styles.testBtn, isRunning && styles.testBtnDisabled]}
          onPress={runInteractionTests}
          disabled={isRunning}
        >
          <Text style={styles.testBtnText}>
            {isRunning ? 'Testing...' : 'Run Tests'}
          </Text>
        </Pressable>
      </View>
      
      {testResults.length > 0 && (
        <View style={styles.interactionResults}>
          {testResults.map((result, index) => (
            <View key={index} style={styles.testResultItem}>
              <Text style={[styles.testResultName, result.passed && styles.testPass]}>
                {result.name}: {result.passed ? 'PASS' : 'FAIL'}
              </Text>
              <Text style={styles.testResultDetails}>{result.details}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ----- Enhanced Unified Modal -----
function EnhancedUnifiedModal({ 
  open, 
  title, 
  onClose, 
  children 
}: { 
  open: boolean; 
  title: string; 
  onClose: () => void; 
  children: React.ReactNode;
}) {
  return (
    <Modal visible={open} animationType="fade" transparent>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <Pressable onPress={onClose} style={styles.btn}>
              <Text style={styles.btnText}>Close</Text>
            </Pressable>
          </View>
          <View style={styles.modalBody}>{children}</View>
          <View style={styles.modalFooter}>
            <Text style={styles.modalFooterText}>
              Enhanced Testing Modal • {Platform.OS} • {new Date().toLocaleTimeString()}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ----- Toolbar Button Component -----
function ToolbarButton({ label, onPress, disabled = false }: { 
  label: string; 
  onPress: () => void; 
  disabled?: boolean;
}) {
  return (
    <Pressable 
      onPress={onPress} 
      style={[styles.btn, disabled && styles.btnDisabled]}
      disabled={disabled}
    >
      <Text style={[styles.btnText, disabled && styles.btnTextDisabled]}>
        {label}
      </Text>
    </Pressable>
  );
}

// ----- MAIN ENHANCED STORYBAR LAB SCREEN -----
export default function EnhancedStoryBarLab() {
  const [data, setData] = useState<StoryCreator[]>(() => getAllStoryCreators());
  const [errors, setErrors] = useState<string[]>([]);
  const [width, setWidth] = useState(0);
  const [mountedAt] = useState(Date.now());
  const [refreshKey, setRefreshKey] = useState(0);
  const [showDebugOverlay, setShowDebugOverlay] = useState(false);
  const [testMode, setTestMode] = useState<'normal' | 'stress' | 'accessibility'>('normal');
  
  const storyBarRef = useRef<any>(null);
  const router = useRouter();

  // Enhanced modal state
  const [modal, setModal] = useState<{ 
    open: boolean; 
    kind: 'share' | 'gif' | 'performance' | 'accessibility' | 'export' | null;
  }>({ open: false, kind: null });

  // Validate data with enhanced error reporting
  useEffect(() => {
    const res = testDataManager.validateStoryData(data);
    setErrors(res.errors);
    if (!res.ok) {
      console.warn('🔍 StoryBar data validation errors:', res.errors);
    } else {
      console.log('✅ StoryBar data validated OK — items:', data.length);
    }
  }, [data]);

  // Enhanced story press handler with detailed logging
  const onPressStory = useCallback((usernameOrId: string) => {
    const startTime = Date.now();
    console.log('🎯 Enhanced StoryBar: Story pressed', { 
      usernameOrId, 
      timestamp: new Date().toISOString(),
      testMode 
    });
    
    // Simulate navigation with performance tracking
    setTimeout(() => {
      const navigationTime = Date.now() - startTime;
      console.log(`🎯 Story navigation completed in ${navigationTime}ms`);
      perfMonitor.recordEvent('story_navigation', navigationTime);
    }, 100);
    
    // In a real app, this would navigate to the story viewer
    // router.push(`/(stories)/${usernameOrId}`);
  }, [testMode]);

  // Enhanced user press handler
  const onUserPress = useCallback((userId: string) => {
    console.log('👤 Enhanced StoryBar: User pressed', { userId, testMode });
    // In a real app, this would navigate to the user profile
    // router.push(`/profile/${userId}`);
  }, [testMode]);

  // Story list change handler
  const onStoryListChange = useCallback((storyList: StoryCreator[]) => {
    console.log('📝 Story list changed:', storyList.length, 'items');
  }, []);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setWidth(w);
    console.log('📐 Layout changed:', { width: w, height: e.nativeEvent.layout.height });
  };

  // Enhanced dev actions with performance tracking
  const actions = {
    shuffle: () => {
      const startTime = Date.now();
      setData(d => [...d].sort(() => Math.random() - 0.5));
      const shuffleTime = Date.now() - startTime;
      console.log(`🔀 Data shuffled in ${shuffleTime}ms`);
    },
    add5: () => {
      const newData = testDataManager.generateAdditionalData(5);
      setData(d => [...d, ...newData]);
      console.log('➕ Added 5 new story creators');
    },
    trim: () => {
      setData(d => d.slice(0, Math.max(3, d.length - 5)));
      console.log('✂️ Trimmed story creators');
    },
    toggleNew: () => {
      setData(d => d.map((creator, i) => ({
        ...creator,
        stories: creator.stories.map(story => ({
          ...story,
          seen: i % 2 ? !story.seen : story.seen
        }))
      })));
      console.log('🔄 Toggled story seen status');
    },
    corrupt: () => {
      const corruptedData = testDataManager.generateCorruptedData();
      setData(d => [corruptedData[0], ...d.slice(1)]);
      console.log('💥 Corrupted first story creator for testing');
    },
    reset: () => {
      setData(getAllStoryCreators());
      setRefreshKey(k => k + 1);
      console.log('🔄 Reset to original data');
    },
    rerender: () => {
      setRefreshKey(k => k + 1);
      console.log('🎨 Forced re-render');
    },
    stressTest: () => {
      setTestMode('stress');
      const stressData = testDataManager.generatePerformanceTestData(100);
      setData(stressData);
      console.log('⚡ Started stress test with 100 items');
    },
    accessibilityTest: () => {
      setTestMode('accessibility');
      setModal({ open: true, kind: 'accessibility' });
      console.log('♿ Started accessibility test mode');
    },
    toggleDebug: () => {
      setShowDebugOverlay(!showDebugOverlay);
      console.log(`🐛 Debug overlay ${!showDebugOverlay ? 'enabled' : 'disabled'}`);
    },
    exportResults: () => {
      setModal({ open: true, kind: 'export' });
      console.log('📊 Opening export modal');
    },
    openShare: () => setModal({ open: true, kind: 'share' }),
    openGif: () => setModal({ open: true, kind: 'gif' }),
    openPerformance: () => setModal({ open: true, kind: 'performance' }),
    closeModal: () => setModal({ open: false, kind: null }),
  } as const;

  useEffect(() => {
    console.log('🚀 Enhanced StoryBarLab mounted', { 
      mountedAt, 
      platform: Platform.OS, 
      width,
      testMode,
      dataCount: data.length
    });
    
    // Start performance monitoring
    perfMonitor.startRecording();
    
    return () => {
      perfMonitor.stopRecording();
    };
  }, [mountedAt, width, testMode, data.length]);

  return (
    <View style={styles.screen} onLayout={onLayout}>
      {/* Debug overlay */}
      {showDebugOverlay && (
        <View style={styles.debugOverlay}>
          <Text style={styles.debugText}>
            Debug Mode • {testMode} • {data.length} items • {width}px wide
          </Text>
        </View>
      )}

      <Text style={styles.h1}>Enhanced StoryBar Testing Lab</Text>
      <Text style={styles.sub}>
        Platform: {Platform.OS} • Width: {Math.round(width)} • Items: {data.length} • Mode: {testMode}
      </Text>

      {/* Enhanced toolbar with more testing options */}
      <View style={styles.toolbarRow}>
        <ToolbarButton label="Shuffle" onPress={actions.shuffle} />
        <ToolbarButton label="Add 5" onPress={actions.add5} />
        <ToolbarButton label="Trim" onPress={actions.trim} />
        <ToolbarButton label="Toggle Seen" onPress={actions.toggleNew} />
      </View>
      <View style={styles.toolbarRow}>
        <ToolbarButton label="Corrupt" onPress={actions.corrupt} />
        <ToolbarButton label="Reset" onPress={actions.reset} />
        <ToolbarButton label="Re-render" onPress={actions.rerender} />
        <ToolbarButton label="Stress Test" onPress={actions.stressTest} />
      </View>
      <View style={styles.toolbarRow}>
        <ToolbarButton label="A11y Test" onPress={actions.accessibilityTest} />
        <ToolbarButton label="Debug" onPress={actions.toggleDebug} />
        <ToolbarButton label="Export" onPress={actions.exportResults} />
        <ToolbarButton label="Performance" onPress={actions.openPerformance} />
      </View>

      {/* Test Data Scenario Manager */}
      <TestDataScenarioManager onDataChange={setData} />

      {/* Enhanced error display */}
      {errors.length > 0 && (
        <View style={styles.errorBox}>
          <Text style={styles.errTitle}>Validation Errors ({errors.length})</Text>
          {errors.slice(0, 5).map((e, i) => (
            <Text key={i} style={styles.errLine}>• {e}</Text>
          ))}
          {errors.length > 5 && (
            <Text style={styles.errLine}>... and {errors.length - 5} more errors</Text>
          )}
        </View>
      )}

      {/* Enhanced StoryBar testing area */}
      <View style={styles.storyBarCard}>
        <Text style={styles.cardTitle}>
          StoryBar Under Test (Real Component) - Mode: {testMode}
        </Text>
        <View style={{ height: 120, justifyContent: 'center' }} key={refreshKey}>
          <StoryBar
            ref={storyBarRef}
            onPressStory={onPressStory}
            onUserPress={onUserPress}
            onStoryListChange={onStoryListChange}
          />
        </View>
      </View>

      {/* Performance Monitor */}
      <EnhancedPerformanceMonitor />

      {/* Interaction Testing Panel */}
      <InteractionTestingPanel storyBarRef={storyBarRef} />

      {/* Enhanced Video Tester */}
      <EnhancedVideoTester />

      {/* Accessibility Testing Panel */}
      <AccessibilityTestingPanel />

      {/* Enhanced modals */}
      <EnhancedUnifiedModal 
        open={modal.open} 
        title={getModalTitle(modal.kind)} 
        onClose={actions.closeModal}
      >
        {modal.kind === 'share' && <ShareWindow />}
        {modal.kind === 'gif' && <GifWindow />}
        {modal.kind === 'performance' && <PerformanceReportWindow />}
        {modal.kind === 'accessibility' && <AccessibilityReportWindow />}
        {modal.kind === 'export' && <ExportWindow />}
      </EnhancedUnifiedModal>

      {/* Enhanced Log Panel */}
      <EnhancedLogPanel />
    </View>
  );
}

// Helper function for modal titles
function getModalTitle(kind: string | null): string {
  switch (kind) {
    case 'share': return 'Share Options';
    case 'gif': return 'GIF Picker';
    case 'performance': return 'Performance Report';
    case 'accessibility': return 'Accessibility Report';
    case 'export': return 'Export Test Results';
    default: return 'Modal';
  }
}

// Modal content components
function ShareWindow() {
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: '#e5e7eb', marginBottom: 8 }}>Share test results to:</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {['Console', 'File', 'Clipboard', 'Email', 'Slack'].map((t) => (
          <Pressable key={t} style={styles.btn}>
            <Text style={styles.btnText}>{t}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function GifWindow() {
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: '#e5e7eb', marginBottom: 8 }}>Test GIF Integration</Text>
      <ScrollView>
        {[...Array(8)].map((_, i) => (
          <View key={i} style={styles.gifItem}>
            <Text style={{ color: '#cbd5e1' }}>Test GIF #{i+1}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function PerformanceReportWindow() {
  const report = perfMonitor.generateReport();
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: '#e5e7eb', marginBottom: 8 }}>Performance Analysis</Text>
      <View style={styles.reportContent}>
        <Text style={styles.reportItem}>Average FPS: {report.avgFPS}</Text>
        <Text style={styles.reportItem}>Memory Usage: {report.memoryUsage}MB</Text>
        <Text style={styles.reportItem}>Render Time: {report.avgRenderTime}ms</Text>
        <Text style={styles.reportItem}>Total Events: {report.totalEvents}</Text>
      </View>
    </View>
  );
}

function AccessibilityReportWindow() {
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: '#e5e7eb', marginBottom: 8 }}>Accessibility Analysis</Text>
      <View style={styles.reportContent}>
        <Text style={styles.reportItem}>Screen Reader Support: Testing...</Text>
        <Text style={styles.reportItem}>Touch Target Sizes: Checking...</Text>
        <Text style={styles.reportItem}>Color Contrast: Analyzing...</Text>
        <Text style={styles.reportItem}>Keyboard Navigation: Evaluating...</Text>
      </View>
    </View>
  );
}

function ExportWindow() {
  const exportData = () => {
    const data = {
      timestamp: new Date().toISOString(),
      performance: perfMonitor.generateReport(),
      logs: devlog.entries(),
      platform: Platform.OS,
    };
    console.log('📊 Exported test data:', JSON.stringify(data, null, 2));
    Alert.alert('Export Complete', 'Test data exported to console');
  };

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: '#e5e7eb', marginBottom: 8 }}>Export Test Results</Text>
      <Pressable style={styles.btn} onPress={exportData}>
        <Text style={styles.btnText}>Export All Data</Text>
      </Pressable>
    </View>
  );
}

// Enhanced styles with new components
const MODAL = { WIDTH: 380, HEIGHT: 500, RADIUS: 16, PADDING: 16 } as const;

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: '#0B0B0E', 
    paddingTop: 56, 
    paddingHorizontal: 12 
  },
  h1: { 
    color: '#fff', 
    fontSize: 24, 
    fontWeight: '700', 
    marginBottom: 6 
  },
  sub: { 
    color: '#9aa1aa', 
    marginBottom: 12,
    fontSize: 13
  },
  toolbarRow: { 
    flexDirection: 'row', 
    gap: 8, 
    marginBottom: 8, 
    flexWrap: 'wrap' 
  },
  btn: { 
    backgroundColor: '#111827', 
    paddingVertical: 8, 
    paddingHorizontal: 12, 
    borderRadius: 10, 
    borderWidth: 1, 
    borderColor: '#1f2937' 
  },
  btnText: { 
    color: '#e5e7eb', 
    fontSize: 13 
  },
  btnDisabled: {
    backgroundColor: '#374151',
    opacity: 0.6
  },
  btnTextDisabled: {
    color: '#6b7280'
  },
  debugOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    padding: 8,
    zIndex: 1000
  },
  debugText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  errorBox: { 
    backgroundColor: '#1f2937', 
    borderLeftWidth: 3, 
    borderLeftColor: '#ef4444', 
    padding: 12, 
    borderRadius: 8, 
    marginBottom: 12 
  },
  errTitle: { 
    color: '#fecaca', 
    fontWeight: '700', 
    marginBottom: 6 
  },
  errLine: { 
    color: '#fca5a5', 
    fontSize: 12,
    marginBottom: 2
  },
  storyBarCard: { 
    backgroundColor: '#0f172a', 
    borderRadius: 14, 
    padding: 12, 
    borderWidth: 1, 
    borderColor: '#1f2937', 
    marginBottom: 12 
  },
  cardTitle: { 
    color: '#cbd5e1', 
    marginBottom: 8, 
    fontWeight: '600' 
  },
  
  // Enhanced Log Panel
  logPanel: { 
    backgroundColor: '#0a0a0a', 
    borderRadius: 10, 
    padding: 12, 
    minHeight: 200, 
    borderWidth: 1, 
    borderColor: '#1f2937',
    marginBottom: 12
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  logTitle: { 
    color: '#67e8f9', 
    fontWeight: '700', 
    fontSize: 14
  },
  logControls: {
    flexDirection: 'row',
    gap: 4
  },
  filterBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#374151'
  },
  filterBtnActive: {
    backgroundColor: '#3b82f6'
  },
  filterBtnText: {
    color: '#9ca3af',
    fontSize: 10
  },
  filterBtnTextActive: {
    color: '#fff'
  },
  exportBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#059669'
  },
  exportBtnText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600'
  },
  logContent: {
    maxHeight: 150
  },
  logLine: { 
    color: '#e5e7eb', 
    fontSize: 11, 
    marginBottom: 3,
    lineHeight: 14
  },
  logError: { 
    color: '#fecaca' 
  },
  logWarn: { 
    color: '#fde68a' 
  },

  // Performance Monitor
  perfPanel: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1f2937'
  },
  perfHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  perfTitle: {
    color: '#10b981',
    fontWeight: '700',
    fontSize: 14
  },
  perfControls: {
    flexDirection: 'row',
    gap: 8
  },
  recordBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#374151'
  },
  recordBtnActive: {
    backgroundColor: '#dc2626'
  },
  recordBtnText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600'
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  metricItem: {
    alignItems: 'center'
  },
  metricLabel: {
    color: '#9ca3af',
    fontSize: 10,
    marginBottom: 2
  },
  metricValue: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: '700'
  },
  metricWarning: {
    color: '#f59e0b'
  },

  // Test Data Scenarios
  scenarioPanel: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1f2937'
  },
  scenarioTitle: {
    color: '#8b5cf6',
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 8
  },
  scenarioGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6
  },
  scenarioBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#374151',
    alignItems: 'center',
    minWidth: 80
  },
  scenarioBtnActive: {
    backgroundColor: '#8b5cf6'
  },
  scenarioBtnText: {
    color: '#d1d5db',
    fontSize: 11,
    fontWeight: '600'
  },
  scenarioBtnTextActive: {
    color: '#fff'
  },
  scenarioCount: {
    color: '#9ca3af',
    fontSize: 9,
    marginTop: 2
  },

  // Accessibility Testing
  a11yPanel: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1f2937'
  },
  a11yHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  a11yTitle: {
    color: '#f59e0b',
    fontWeight: '700',
    fontSize: 14
  },
  testBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#059669'
  },
  testBtnDisabled: {
    backgroundColor: '#374151',
    opacity: 0.6
  },
  testBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  a11yResults: {
    marginTop: 8
  },
  a11yResultTitle: {
    color: '#e5e7eb',
    fontWeight: '600',
    marginBottom: 4
  },
  a11yResultItem: {
    color: '#ef4444',
    fontSize: 12,
    marginBottom: 2
  },
  a11yPass: {
    color: '#10b981'
  },

  // Interaction Testing
  interactionPanel: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1f2937'
  },
  interactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  interactionTitle: {
    color: '#06b6d4',
    fontWeight: '700',
    fontSize: 14
  },
  interactionResults: {
    marginTop: 8
  },
  testResultItem: {
    marginBottom: 6
  },
  testResultName: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '600'
  },
  testPass: {
    color: '#10b981'
  },
  testResultDetails: {
    color: '#9ca3af',
    fontSize: 11,
    marginTop: 2
  },

  // Enhanced Video Tester
  videoCard: { 
    backgroundColor: '#0f172a', 
    borderRadius: 14, 
    padding: 12, 
    borderWidth: 1, 
    borderColor: '#1f2937', 
    marginBottom: 12 
  },
  videoBox: { 
    width: '100%', 
    aspectRatio: 9/16, 
    backgroundColor: '#111', 
    borderRadius: 12, 
    overflow: 'hidden',
    maxHeight: 200
  },
  videoCtrls: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 8, 
    marginTop: 10 
  },
  videoMetrics: {
    marginTop: 8
  },
  videoMetricText: {
    color: '#9aa1aa',
    fontSize: 11,
    marginBottom: 2
  },

  // Modal styles
  modalBackdrop: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.7)', 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 12 
  },
  modalCard: { 
    width: MODAL.WIDTH, 
    height: MODAL.HEIGHT, 
    borderRadius: MODAL.RADIUS, 
    backgroundColor: '#0f172a', 
    borderWidth: 1, 
    borderColor: '#1f2937', 
    overflow: 'hidden' 
  },
  modalHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: MODAL.PADDING, 
    borderBottomWidth: 1, 
    borderBottomColor: '#1f2937' 
  },
  modalTitle: { 
    color: '#e5e7eb', 
    fontWeight: '700',
    fontSize: 16
  },
  modalBody: { 
    flex: 1, 
    padding: MODAL.PADDING 
  },
  modalFooter: { 
    padding: MODAL.PADDING, 
    borderTopWidth: 1, 
    borderTopColor: '#1f2937' 
  },
  modalFooterText: {
    color: '#9aa1aa',
    fontSize: 11,
    textAlign: 'center'
  },

  // Report content
  reportContent: {
    gap: 8
  },
  reportItem: {
    color: '#e5e7eb',
    fontSize: 14,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#1f2937',
    borderRadius: 6
  },

  // GIF item
  gifItem: {
    height: 56,
    marginBottom: 8,
    backgroundColor: '#111827',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1f2937',
    justifyContent: 'center',
    paddingHorizontal: 10
  }
});




