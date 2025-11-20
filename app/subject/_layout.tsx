import { Stack } from 'expo-router';
import React from 'react';

export default function SubjectLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Remove automatic title headers
        animation: 'slide_from_right',
        contentStyle: {
          backgroundColor: 'transparent',
        },
      }}
    >
      <Stack.Screen 
        name="[id]" 
        options={{
          headerShown: false,
        }} 
      />
    </Stack>
  );
}
