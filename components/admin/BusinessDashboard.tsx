import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  Heart, 
  Flame, 
  DollarSign,
  Eye,
  MessageCircle,
  Share2,
  Target,
} from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { responsiveSize } from '../../utils/screenUtils';

const { width: screenWidth } = Dimensions.get('window');

interface DashboardMetrics {
  dailyActiveUsers: number;
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  conversionRate: number;
  totalLikes: number;
  totalSuperVotes: number;
  totalShares: number;
  engagementRate: number;
  topPerformingItems: any[];
  userSegments: any[];
  revenueByCategory: any[];
  superVotesByCategory: any[];
}

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  change, 
  changeType = 'neutral', 
  icon, 
  color 
}) => (
  <View style={[styles.metricCard, { borderLeftColor: color }]}>
    <View style={styles.metricHeader}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        {icon}
      </View>
      <Text style={styles.metricTitle}>{title}</Text>
    </View>
    
    <Text style={styles.metricValue}>{value}</Text>
    
    {change && (
      <Text style={[
        styles.metricChange,
        changeType === 'positive' && styles.positiveChange,
        changeType === 'negative' && styles.negativeChange,
      ]}>
        {change}
      </Text>
    )}
  </View>
);

export default function BusinessDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    loadDashboardData();
  }, [timeRange]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Get date range
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - (timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90));

      // Fetch daily metrics
      const { data: dailyMetrics } = await supabase
        .from('daily_metrics')
        .select('*')
        .gte('date', startDate.toISOString().split('T')[0])
        .lte('date', endDate.toISOString().split('T')[0])
        .order('date', { ascending: false });

      // Aggregate metrics
      const totalMetrics = dailyMetrics?.reduce((acc, day) => ({
        dailyActiveUsers: Math.max(acc.dailyActiveUsers, day.daily_active_users || 0),
        totalRevenue: acc.totalRevenue + (day.total_revenue || 0),
        totalOrders: acc.totalOrders + (day.total_orders || 0),
        totalLikes: acc.totalLikes + (day.total_likes || 0),
        totalSuperVotes: acc.totalSuperVotes + (day.total_super_votes || 0),
        totalShares: acc.totalShares + (day.total_shares || 0),
        avgEngagement: acc.avgEngagement + (day.avg_engagement_rate || 0),
        days: acc.days + 1,
      }), {
        dailyActiveUsers: 0,
        totalRevenue: 0,
        totalOrders: 0,
        totalLikes: 0,
        totalSuperVotes: 0,
        totalShares: 0,
        avgEngagement: 0,
        days: 0,
      });

      // Get top performing products
      const { data: topProducts } = await supabase
        .from('product_performance')
        .select(`
          product_id,
          products!inner(name, images, brand),
          sum(super_votes) as total_super_votes,
          sum(revenue) as total_revenue,
          sum(purchases) as total_purchases
        `)
        .gte('date', startDate.toISOString().split('T')[0])
        .group('product_id, products.name, products.images, products.brand')
        .order('total_super_votes', { ascending: false })
        .limit(10);

      // Get user segments
      const { data: userSegments } = await supabase
        .from('user_ltv')
        .select('value_segment, count(*)')
        .group('value_segment');

      // Get revenue by category
      const { data: categoryRevenue } = await supabase
        .from('products')
        .select(`
          category,
          order_items!inner(
            orders!inner(total_amount)
          )
        `)
        .gte('order_items.orders.created_at', startDate.toISOString());

      // Get super votes by category
      const { data: categorySuperVotes } = await supabase
        .from('super_votes')
        .select(`
          products!inner(category),
          count(*)
        `)
        .gte('created_at', startDate.toISOString())
        .not('product_id', 'is', null)
        .group('products.category');

      const dashboardData: DashboardMetrics = {
        dailyActiveUsers: totalMetrics?.dailyActiveUsers || 0,
        totalRevenue: totalMetrics?.totalRevenue || 0,
        totalOrders: totalMetrics?.totalOrders || 0,
        avgOrderValue: totalMetrics?.totalOrders ? 
          (totalMetrics.totalRevenue / totalMetrics.totalOrders) : 0,
        conversionRate: 0.05, // TODO: Calculate from actual data
        totalLikes: totalMetrics?.totalLikes || 0,
        totalSuperVotes: totalMetrics?.totalSuperVotes || 0,
        totalShares: totalMetrics?.totalShares || 0,
        engagementRate: totalMetrics?.days ? 
          (totalMetrics.avgEngagement / totalMetrics.days) : 0,
        topPerformingItems: topProducts || [],
        userSegments: userSegments || [],
        revenueByCategory: [], // TODO: Process categoryRevenue
        superVotesByCategory: categorySuperVotes || [],
      };

      setMetrics(dashboardData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!metrics) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Failed to load dashboard data</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Business Dashboard</Text>
          
          {/* Time Range Selector */}
          <View style={styles.timeRangeContainer}>
            {['7d', '30d', '90d'].map((range) => (
              <TouchableOpacity
                key={range}
                style={[
                  styles.timeRangeButton,
                  timeRange === range && styles.timeRangeButtonActive,
                ]}
                onPress={() => setTimeRange(range as any)}
              >
                <Text style={[
                  styles.timeRangeText,
                  timeRange === range && styles.timeRangeTextActive,
                ]}>
                  {range}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <MetricCard
            title="Daily Active Users"
            value={formatNumber(metrics.dailyActiveUsers)}
            change="+12%"
            changeType="positive"
            icon={<Users size={20} color="#8B5CF6" />}
            color="#8B5CF6"
          />
          
          <MetricCard
            title="Total Revenue"
            value={formatCurrency(metrics.totalRevenue)}
            change="+23%"
            changeType="positive"
            icon={<DollarSign size={20} color="#10B981" />}
            color="#10B981"
          />
          
          <MetricCard
            title="Orders"
            value={formatNumber(metrics.totalOrders)}
            change="+8%"
            changeType="positive"
            icon={<ShoppingBag size={20} color="#F59E0B" />}
            color="#F59E0B"
          />
          
          <MetricCard
            title="Avg Order Value"
            value={formatCurrency(metrics.avgOrderValue)}
            change="+15%"
            changeType="positive"
            icon={<Target size={20} color="#EF4444" />}
            color="#EF4444"
          />
          
          <MetricCard
            title="Conversion Rate"
            value={`${(metrics.conversionRate * 100).toFixed(1)}%`}
            change="+0.5%"
            changeType="positive"
            icon={<TrendingUp size={20} color="#3B82F6" />}
            color="#3B82F6"
          />
          
          <MetricCard
            title="Super Votes"
            value={formatNumber(metrics.totalSuperVotes)}
            change="+45%"
            changeType="positive"
            icon={<Flame size={20} color="#FF6B35" />}
            color="#FF6B35"
          />
          
          <MetricCard
            title="Regular Likes"
            value={formatNumber(metrics.totalLikes)}
            change="+18%"
            changeType="positive"
            icon={<Heart size={20} color="#EC4899" />}
            color="#EC4899"
          />
          
          <MetricCard
            title="Engagement Rate"
            value={`${(metrics.engagementRate * 100).toFixed(1)}%`}
            change="+3.2%"
            changeType="positive"
            icon={<Eye size={20} color="#6366F1" />}
            color="#6366F1"
          />
        </View>

        {/* Top Performing Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Performing Items (by Super Votes)</Text>
          <View style={styles.topItemsList}>
            {metrics.topPerformingItems.slice(0, 5).map((item, index) => (
              <View key={item.product_id} style={styles.topItem}>
                <Text style={styles.topItemRank}>#{index + 1}</Text>
                <View style={styles.topItemInfo}>
                  <Text style={styles.topItemName}>{item.products?.name}</Text>
                  <Text style={styles.topItemBrand}>{item.products?.brand}</Text>
                </View>
                <View style={styles.topItemMetrics}>
                  <View style={styles.topItemMetric}>
                    <Flame size={14} color="#FF6B35" />
                    <Text style={styles.topItemMetricValue}>{item.total_super_votes}</Text>
                  </View>
                  <Text style={styles.topItemRevenue}>
                    {formatCurrency(item.total_revenue || 0)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Super Votes by Category */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Super Votes by Category</Text>
          <View style={styles.categoryList}>
            {metrics.superVotesByCategory.map((category, index) => (
              <View key={index} style={styles.categoryItem}>
                <Text style={styles.categoryName}>{category.category || 'Other'}</Text>
                <View style={styles.categoryMetric}>
                  <Flame size={16} color="#FF6B35" />
                  <Text style={styles.categoryValue}>{category.count}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* User Segments */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>User Value Segments</Text>
          <View style={styles.segmentsList}>
            {metrics.userSegments.map((segment, index) => (
              <View key={index} style={styles.segmentItem}>
                <Text style={styles.segmentName}>
                  {segment.value_segment?.toUpperCase() || 'Unknown'}
                </Text>
                <Text style={styles.segmentCount}>{segment.count} users</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: responsiveSize(16),
    fontSize: responsiveSize(16),
    color: '#6B7280',
  },
  errorText: {
    textAlign: 'center',
    fontSize: responsiveSize(16),
    color: '#EF4444',
    margin: responsiveSize(20),
  },
  header: {
    padding: responsiveSize(20),
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: responsiveSize(24),
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: responsiveSize(16),
  },
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: responsiveSize(8),
    padding: responsiveSize(4),
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: responsiveSize(8),
    alignItems: 'center',
    borderRadius: responsiveSize(6),
  },
  timeRangeButtonActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  timeRangeText: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#6B7280',
  },
  timeRangeTextActive: {
    color: '#111827',
  },
  metricsGrid: {
    padding: responsiveSize(20),
    gap: responsiveSize(16),
  },
  metricCard: {
    backgroundColor: '#ffffff',
    borderRadius: responsiveSize(12),
    padding: responsiveSize(16),
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveSize(12),
  },
  iconContainer: {
    width: responsiveSize(32),
    height: responsiveSize(32),
    borderRadius: responsiveSize(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveSize(12),
  },
  metricTitle: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
    fontWeight: '500',
  },
  metricValue: {
    fontSize: responsiveSize(24),
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: responsiveSize(4),
  },
  metricChange: {
    fontSize: responsiveSize(12),
    color: '#6B7280',
  },
  positiveChange: {
    color: '#10B981',
  },
  negativeChange: {
    color: '#EF4444',
  },
  section: {
    backgroundColor: '#ffffff',
    margin: responsiveSize(20),
    marginTop: 0,
    borderRadius: responsiveSize(12),
    padding: responsiveSize(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: '#111827',
    marginBottom: responsiveSize(16),
  },
  topItemsList: {
    gap: responsiveSize(12),
  },
  topItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveSize(8),
  },
  topItemRank: {
    fontSize: responsiveSize(16),
    fontWeight: 'bold',
    color: '#8B5CF6',
    width: responsiveSize(32),
  },
  topItemInfo: {
    flex: 1,
    marginLeft: responsiveSize(12),
  },
  topItemName: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#111827',
  },
  topItemBrand: {
    fontSize: responsiveSize(12),
    color: '#6B7280',
  },
  topItemMetrics: {
    alignItems: 'flex-end',
  },
  topItemMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveSize(4),
  },
  topItemMetricValue: {
    fontSize: responsiveSize(12),
    fontWeight: '600',
    color: '#FF6B35',
    marginLeft: responsiveSize(4),
  },
  topItemRevenue: {
    fontSize: responsiveSize(12),
    color: '#10B981',
    fontWeight: '500',
  },
  categoryList: {
    gap: responsiveSize(12),
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: responsiveSize(8),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  categoryName: {
    fontSize: responsiveSize(14),
    color: '#111827',
    textTransform: 'capitalize',
  },
  categoryMetric: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryValue: {
    fontSize: responsiveSize(14),
    fontWeight: '600',
    color: '#FF6B35',
    marginLeft: responsiveSize(4),
  },
  segmentsList: {
    gap: responsiveSize(8),
  },
  segmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: responsiveSize(8),
  },
  segmentName: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#111827',
  },
  segmentCount: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
  },
});

