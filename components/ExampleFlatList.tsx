import React, { useState, useEffect } from 'react';
import {
  FlatList,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../app/_layout';
import { api } from '../utils/apiClient';

interface ListItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  category: string;
  createdAt: string;
}

interface ExampleFlatListProps {
  endpoint?: string;
  title?: string;
}

export const ExampleFlatList: React.FC<ExampleFlatListProps> = ({
  endpoint = 'https://jsonplaceholder.typicode.com/posts',
  title = 'Example List'
}) => {
  const { colors, isDarkMode } = useAppTheme();
  const [data, setData] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Initial data fetch
  const fetchData = async (pageNum: number = 1, isRefresh: boolean = false) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      // Using axios with async/await
      const response = await api.get(`${endpoint}?_page=${pageNum}&_limit=10`);
      
      // Transform data to match our interface
      const transformedData: ListItem[] = response.map((item: any) => ({
        id: item.id.toString(),
        title: item.title || `Item ${item.id}`,
        subtitle: item.body || item.email || 'No description available',
        imageUrl: `https://picsum.photos/60/60?random=${item.id}`,
        category: 'General',
        createdAt: new Date().toISOString(),
      }));

      if (isRefresh || pageNum === 1) {
        setData(transformedData);
      } else {
        setData(prevData => [...prevData, ...transformedData]);
      }

      // Check if there's more data (assuming API returns less than 10 items when no more)
      setHasMore(transformedData.length === 10);
      setPage(pageNum);

    } catch (error: any) {
      console.error('Failed to fetch data:', error.message);
      // You could show an error toast here
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  // Load initial data
  useEffect(() => {
    fetchData(1);
  }, []);

  // Pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData(1, true);
  };

  // Load more data (pagination)
  const loadMore = async () => {
    if (!loadingMore && hasMore) {
      await fetchData(page + 1);
    }
  };

  // Render individual list item
  const renderItem = ({ item, index }: { item: ListItem; index: number }) => (
    <TouchableOpacity
      style={[
        styles.itemContainer,
        {
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
        }
      ]}
      onPress={() => {
        // console.log('Item pressed:', item.title);
        // Handle item press - navigate to detail screen, etc.
      }}
      activeOpacity={0.7}
    >
      <View style={styles.itemContent}>
        {/* Item Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.itemImage}
            defaultSource={{ uri: 'https://via.placeholder.com/60x60/cccccc/ffffff?text=?' }}
          />
        </View>

        {/* Item Details */}
        <View style={styles.itemDetails}>
          <Text
            style={[styles.itemTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text
            style={[styles.itemSubtitle, { color: colors.textSecondary }]}
            numberOfLines={3}
          >
            {item.subtitle}
          </Text>
          <View style={styles.itemMeta}>
            <View style={[styles.categoryBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.categoryText, { color: colors.primary }]}>
                {item.category}
              </Text>
            </View>
            <Text style={[styles.dateText, { color: colors.textSecondary }]}>
              {new Date(item.createdAt).toLocaleDateString('fr-FR')}
            </Text>
          </View>
        </View>

        {/* Arrow indicator */}
        <View style={styles.arrowContainer}>
          <Text style={[styles.arrow, { color: colors.textSecondary }]}>›</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render loading footer for pagination
  const renderFooter = () => {
    if (!loadingMore) return null;
    
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Chargement...
        </Text>
      </View>
    );
  };

  // Render empty state
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        Aucun élément
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        Les données apparaîtront ici une fois chargées
      </Text>
    </View>
  );

  // Render item separator
  const renderSeparator = () => (
    <View style={[styles.separator, { backgroundColor: colors.border }]} />
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Chargement des données...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {title}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {data.length} élément{data.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* FlatList with all optimizations */}
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={renderSeparator}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
              title="Actualisation..."
              titleColor={colors.textSecondary}
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          initialNumToRender={10}
          getItemLayout={(data, index) => ({
            length: 100,
            offset: 100 * index,
            index,
          })}
          style={styles.flatList}
          contentContainerStyle={data.length === 0 ? styles.emptyContentContainer : undefined}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  flatList: {
    flex: 1,
  },
  itemContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageContainer: {
    marginRight: 16,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  itemDetails: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 22,
  },
  itemSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
  },
  arrowContainer: {
    marginLeft: 12,
  },
  arrow: {
    fontSize: 20,
    fontWeight: '300',
  },
  separator: {
    height: 1,
    marginLeft: 96, // Align with text content
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  footerText: {
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyContentContainer: {
    flexGrow: 1,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default ExampleFlatList;
