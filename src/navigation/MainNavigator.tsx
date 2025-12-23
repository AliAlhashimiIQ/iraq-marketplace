import React from 'react';
import { createBottomTabNavigator, BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useI18n } from '../context/I18nContext';
import { useUnreadCount } from '../hooks/useMessages';

// Screens
import { HomeFeedScreen } from '../screens/home/HomeFeedScreen';
import { ListingDetailScreen } from '../screens/home/ListingDetailScreen';
import { CreateListingScreen } from '../screens/create/CreateListingScreen';
import { FavoritesScreen } from '../screens/favorites/FavoritesScreen';
import { MessagesListScreen } from '../screens/messages/MessagesListScreen';
import { ChatThreadScreen } from '../screens/messages/ChatThreadScreen';
import { AccountScreen } from '../screens/account/AccountScreen';
import { MyListingsScreen } from '../screens/account/MyListingsScreen';

const Tab = createBottomTabNavigator();
const HomeStack = createStackNavigator();
const MessagesStack = createStackNavigator();
const AccountStack = createStackNavigator();

function HomeStackNavigator() {
    const { t, isRTL } = useI18n();
    return (
        <HomeStack.Navigator>
            <HomeStack.Screen name="HomeFeed" component={HomeFeedScreen} options={{ headerShown: false }} />
            <HomeStack.Screen
                name="ListingDetail"
                component={ListingDetailScreen}
                options={{
                    title: '',
                    headerBackTitle: t('common.back'),
                }}
            />
        </HomeStack.Navigator>
    );
}

function MessagesStackNavigator() {
    const { t } = useI18n();
    return (
        <MessagesStack.Navigator>
            <MessagesStack.Screen name="MessagesList" component={MessagesListScreen} options={{ headerShown: false }} />
            <MessagesStack.Screen
                name="ChatThread"
                component={ChatThreadScreen}
                options={{
                    title: t('listing.chat'),
                    headerBackTitle: t('common.back'),
                }}
            />
        </MessagesStack.Navigator>
    );
}

function AccountStackNavigator() {
    const { t } = useI18n();
    return (
        <AccountStack.Navigator>
            <AccountStack.Screen name="AccountMain" component={AccountScreen} options={{ headerShown: false }} />
            <AccountStack.Screen
                name="MyListings"
                component={MyListingsScreen}
                options={{
                    title: t('listing.myListings'),
                    headerBackTitle: t('common.back'),
                }}
            />
        </AccountStack.Navigator>
    );
}

export function MainNavigator() {
    const { t, isRTL } = useI18n();
    const { data: unreadCount = 0 } = useUnreadCount();

    return (
        <Tab.Navigator
            screenOptions={({ route }: { route: { name: string } }) => ({
                tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) => {
                    let iconName: keyof typeof Ionicons.glyphMap;

                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Create') {
                        iconName = focused ? 'add-circle' : 'add-circle-outline';
                    } else if (route.name === 'Favorites') {
                        iconName = focused ? 'heart' : 'heart-outline';
                    } else if (route.name === 'Messages') {
                        iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
                    } else {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#2563eb',
                tabBarInactiveTintColor: '#64748b',
                headerShown: false,
                tabBarStyle: {
                    borderTopWidth: 1,
                    borderTopColor: '#e2e8f0',
                    paddingTop: 8,
                    paddingBottom: 8,
                    height: 60,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '500',
                },
            })}
        >
            <Tab.Screen
                name="Home"
                component={HomeStackNavigator}
                options={{ tabBarLabel: t('nav.home') }}
            />
            <Tab.Screen
                name="Create"
                component={CreateListingScreen}
                options={{ tabBarLabel: t('nav.create') }}
            />
            <Tab.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{ tabBarLabel: t('nav.favorites') }}
            />
            <Tab.Screen
                name="Messages"
                component={MessagesStackNavigator}
                options={{
                    tabBarLabel: t('nav.messages'),
                    tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
                }}
            />
            <Tab.Screen
                name="Account"
                component={AccountStackNavigator}
                options={{ tabBarLabel: t('nav.account') }}
            />
        </Tab.Navigator>
    );
}
