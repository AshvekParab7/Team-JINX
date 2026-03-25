import React, { useState } from 'react';
import {
    View, Text, TouchableOpacity, Image,
    StyleSheet, ActivityIndicator, ScrollView
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';

import { analyzeWork } from '../../src/services/aiService';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '../../src/constants/theme';

export default function VerifyWork() {

    const [before, setBefore] = useState(null);
    const [after, setAfter] = useState(null);
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);

    const pickImage = async (setFunc) => {
        const res = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.6,
        });

        if (!res.canceled) {
            setFunc(res.assets[0].uri);
        }
    };

    const runAI = async () => {
        if (!before || !after) return;

        setLoading(true);
        try {
            const res = await analyzeWork(before, after);
            setResult(res);

            global.verificationResults = global.verificationResults || [];
            global.verificationResults.push({
                before,
                after,
                result: res,
                time: new Date().toLocaleTimeString()
            });

        } catch (err) {
            setResult("Failed to analyze work. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const renderImageCard = (label, image, setFunc) => (
        <BlurView intensity={30} tint="dark" style={styles.card}>
            <Text style={styles.cardTitle}>{label}</Text>

            {image ? (
                <Image source={{ uri: image }} style={styles.image} />
            ) : (
                <View style={styles.placeholder}>
                    <Ionicons name="image-outline" size={32} color="#94A3B8" />
                    <Text style={styles.placeholderText}>No Image</Text>
                </View>
            )}

            <TouchableOpacity
                style={styles.uploadBtn}
                onPress={() => pickImage(setFunc)}
            >
                <Ionicons name="cloud-upload-outline" size={16} color="#E9D5FF" />
                <Text style={styles.uploadText}>Upload</Text>
            </TouchableOpacity>
        </BlurView>
    );

    return (
        <LinearGradient
            colors={['#1F1B4C', '#0B0F19', '#100D28']}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={{ paddingBottom: SPACING.xxl }}>
                <Text style={styles.title}>AI Work Verification</Text>
                <Text style={styles.subtitle}>
                    Upload before & after images to verify task completion
                </Text>

                {renderImageCard("Before Work", before, setBefore)}
                {renderImageCard("After Work", after, setAfter)}

                <TouchableOpacity
                    style={[
                        styles.runBtn,
                        (!before || !after || loading) && { opacity: 0.5 }
                    ]}
                    onPress={runAI}
                    disabled={!before || !after || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="sparkles-outline" size={18} color="#fff" />
                            <Text style={styles.runText}>Run AI Verification</Text>
                        </>
                    )}
                </TouchableOpacity>

                {result ? (
                    <BlurView intensity={30} tint="dark" style={styles.resultCard}>
                        <Text style={styles.resultTitle}>Result</Text>
                        <Text style={styles.resultText}>{result}</Text>
                    </BlurView>
                ) : null}
            </ScrollView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: SPACING.md,
    },

    title: {
        fontSize: FONT_SIZES.xl,
        fontWeight: '800',
        color: COLORS.white,
        marginBottom: 4,
    },

    subtitle: {
        fontSize: FONT_SIZES.sm,
        color: '#94A3B8',
        marginBottom: SPACING.lg,
    },

    card: {
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        borderWidth: 1,
        borderColor: 'rgba(148,163,184,0.1)',
    },

    cardTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        color: '#E2E8F0',
        marginBottom: SPACING.sm,
    },

    image: {
        width: '100%',
        height: 180,
        borderRadius: RADIUS.md,
        marginBottom: SPACING.sm,
    },

    placeholder: {
        height: 180,
        borderRadius: RADIUS.md,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },

    placeholderText: {
        color: '#94A3B8',
        marginTop: 6,
        fontSize: FONT_SIZES.xs,
    },

    uploadBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: 'rgba(168, 85, 247, 0.2)',
        borderColor: '#A855F7',
        borderWidth: 1,
        paddingVertical: 8,
        borderRadius: RADIUS.md,
    },

    uploadText: {
        color: '#E9D5FF',
        fontWeight: '700',
        fontSize: FONT_SIZES.xs,
        textTransform: 'uppercase',
    },

    runBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#8B5CF6',
        paddingVertical: 12,
        borderRadius: RADIUS.md,
        marginTop: SPACING.md,
    },

    runText: {
        color: '#fff',
        fontWeight: '800',
        fontSize: FONT_SIZES.sm,
        textTransform: 'uppercase',
    },

    resultCard: {
        marginTop: SPACING.lg,
        padding: SPACING.md,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: 'rgba(148,163,184,0.1)',
    },

    resultTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        color: '#E2E8F0',
        marginBottom: 6,
    },

    resultText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.sm,
        lineHeight: 20,
    },
});