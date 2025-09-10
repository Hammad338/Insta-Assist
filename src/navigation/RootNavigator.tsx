// src/navigation/RootNavigator.tsx
import React, { type ReactElement } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HeaderLanguageToggle from "../components/HeaderLanguageToggle";
import RequestsScreen from "../screens/RequestsScreen";
import ChatScreen from "../screens/ChatScreen";

// Screens
import WelcomeScreen from "../screens/WelcomeScreen";
import LoginScreen from "../screens/LoginScreen";
import SignupScreen from "../screens/SignupScreen";
import DashboardScreen from "../screens/DashboardScreen";
import ServiceUserScreen from "../screens/ServiceUserScreen";
import ServiceHelperScreen from "../screens/ServiceHelperScreen";
import UserFormScreen from "../screens/UserFormScreen";
import HelperFormScreen from "../screens/HelperFormScreen";
import MyRequestsScreen from "../screens/MyRequestsScreen";
import MyOffersScreen from "../screens/MyOffersScreen";
import AccountScreen from "../screens/AccountScreen";

// Keep the stack itself untyped to avoid noisy generics
const Stack = createNativeStackNavigator();

// Create an "any" alias of the Navigator to silence bogus `id` requirements
const AnyStackNavigator =
  (Stack.Navigator as unknown) as React.ComponentType<any>;

const baseScreenOptions = {
  headerTitleAlign: "center" as const,
  headerTintColor: "#111827",
  contentStyle: { backgroundColor: "#f3f4f6" },
  // Make sure this is a ReactNode to avoid versioned React type mismatches
  headerRight: () => ( <HeaderLanguageToggle /> ) as React.ReactNode,
};

export default function RootNavigator(): ReactElement {
  return (
    <NavigationContainer>
      <AnyStackNavigator
        initialRouteName="Welcome"
        screenOptions={baseScreenOptions as any}
      >
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{ headerShown: false }}
        />  
        <Stack.Screen name="Requests" component={RequestsScreen} options={{ title: "Requests" }} />
        <Stack.Screen name="Chat" component={ChatScreen} options={{ title: "Chat" }} />

        <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Log In" }} />
        <Stack.Screen name="Signup" component={SignupScreen} options={{ title: "Sign Up" }} />

        <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: "InstaAssist" }} />

        <Stack.Screen name="ServiceUser" component={ServiceUserScreen} options={{ title: "Choose a Service" }} />
        <Stack.Screen name="ServiceHelper" component={ServiceHelperScreen} options={{ title: "Offer a Service" }} />

        <Stack.Screen name="UserForm" component={UserFormScreen} options={{ title: "Your Request" }} />
        <Stack.Screen name="HelperForm" component={HelperFormScreen} options={{ title: "Helper Details" }} />

        <Stack.Screen name="MyRequests" component={MyRequestsScreen} options={{ title: "My Requests" }} />
        <Stack.Screen name="MyOffers" component={MyOffersScreen} options={{ title: "My Offers" }} />
        <Stack.Screen name="Account" component={AccountScreen} options={{ title: "Account" }} />
      </AnyStackNavigator>
    </NavigationContainer>
  );
}
