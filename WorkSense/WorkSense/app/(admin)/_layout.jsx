import { Stack } from 'expo-router';

export default function AdminLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="dashboard" />
            <Stack.Screen name="live-map" />
            <Stack.Screen name="verification" />
            <Stack.Screen name="alerts" />
            <Stack.Screen name="dustbin" />
        </Stack>
    );
}
