import { useState, useCallback } from 'react';
import {
    View, Text, FlatList, StyleSheet,
    TouchableOpacity, RefreshControl
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import apiClient from '../../src/constants/api';
import { COLORS, SPACING, FONT_SIZES, RADIUS } from '../../src/constants/theme';

export default function ReportsScreen() {
    const router = useRouter();
    const [refreshing, setRefreshing] = useState(false);

    // 🔥 HARDCODED DATA
    const [reports, setReports] = useState([
        {
            id: 1,
            task_id: 'TSK-101',
            created_at: new Date(),
            sla_met: true,
            actual_duration_minutes: 25,
            image_similarity_percentage: 88,
            gps_distance_meters: 12,
            before_image_quality_score: 70,
            after_image_quality_score: 90,
            sla_analysis_text: 'Task completed efficiently with strong visual improvement and minimal delay.'
        },
        {
            id: 2,
            task_id: 'TSK-102',
            created_at: new Date(),
            sla_met: false,
            actual_duration_minutes: 55,
            image_similarity_percentage: 45,
            gps_distance_meters: 30,
            before_image_quality_score: 60,
            after_image_quality_score: 50,
            sla_analysis_text: 'Delay observed and improvement quality is moderate. Needs attention.'
        },
        {
            id: 3,
            task_id: 'TSK-103',
            created_at: new Date(),
            sla_met: true,
            actual_duration_minutes: 18,
            image_similarity_percentage: 92,
            gps_distance_meters: 5,
            before_image_quality_score: 80,
            after_image_quality_score: 95,
            sla_analysis_text: 'Excellent work. High accuracy and completion speed.'
        }
    ]);

    useFocusEffect(
        useCallback(() => { }, [])
    );

    async function onRefresh() {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    }

    function navigateToReport(report) {
        router.push({
            pathname: '/(worker)/task-completion-report',
            params: { taskId: report.task_id }
        });
    }

    const getColor = (val) => {
        if (val >= 80) return COLORS.success;
        if (val >= 50) return COLORS.warning;
        return COLORS.error;
    };

    const renderReportCard = (report) => (
        <BlurView intensity={30} tint="dark" style={styles.card}>
            <TouchableOpacity onPress={() => navigateToReport(report)} activeOpacity={0.8}>

                {/* HEADER */}
                <View style={styles.headerRow}>
                    <View style={styles.leftHeader}>
                        <Ionicons name="document-text-outline" size={20} color="#A855F7" />
                        <View>
                            <Text style={styles.taskId}>{report.task_id}</Text>
                            <Text style={styles.date}>Today</Text>
                        </View>
                    </View>

                    <View style={[
                        styles.badge,
                        { backgroundColor: report.sla_met ? 'rgba(0,255,150,0.15)' : 'rgba(255,50,100,0.15)' }
                    ]}>
                        <Text style={{
                            color: report.sla_met ? COLORS.success : COLORS.error,
                            fontSize: 10,
                            fontWeight: '700'
                        }}>
                            {report.sla_met ? 'ON TIME' : 'DELAYED'}
                        </Text>
                    </View>
                </View>

                {/* METRICS */}
                <View style={styles.metrics}>
                    <View style={styles.metricBox}>
                        <Text style={styles.metricLabel}>Time</Text>
                        <Text style={styles.metricValue}>{report.actual_duration_minutes}m</Text>
                    </View>

                    <View style={styles.metricBox}>
                        <Text style={styles.metricLabel}>Quality</Text>
                        <Text style={[styles.metricValue, { color: getColor(report.image_similarity_percentage) }]}>
                            {report.image_similarity_percentage}%
                        </Text>
                    </View>

                    <View style={styles.metricBox}>
                        <Text style={styles.metricLabel}>Distance</Text>
                        <Text style={styles.metricValue}>{report.gps_distance_meters}m</Text>
                    </View>
                </View>

                {/* QUALITY BARS */}
                <View style={styles.qualityRow}>
                    <View style={styles.qualityBox}>
                        <Text style={styles.qualityText}>Before</Text>
                        <View style={[styles.qualityBar, { width: `${report.before_image_quality_score}%`, backgroundColor: getColor(report.before_image_quality_score) }]} />
                    </View>

                    <View style={styles.qualityBox}>
                        <Text style={styles.qualityText}>After</Text>
                        <View style={[styles.qualityBar, { width: `${report.after_image_quality_score}%`, backgroundColor: getColor(report.after_image_quality_score) }]} />
                    </View>
                </View>

                {/* SUMMARY */}
                <Text style={styles.summary}>{report.sla_analysis_text}</Text>

                {/* BUTTON */}
                <View style={styles.btn}>
                    <Text style={styles.btnText}>View Details</Text>
                    <Ionicons name="arrow-forward" size={16} color="#A855F7" />
                </View>

            </TouchableOpacity>
        </BlurView>
    );

    return (
        <LinearGradient colors={['#100D28', '#1A1B30', '#1F1B4C']} style={styles.container}>

            {/* HEADER */}
            <View style={styles.topHeader}>
                <Text style={styles.title}>Reports</Text>
                <Text style={styles.subtitle}>Your recent performance insights</Text>
            </View>

            <FlatList
                data={reports}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => renderReportCard(item)}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#A855F7"
                    />
                }
            />

        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: SPACING.md },

    topHeader: { marginBottom: SPACING.lg },
    title: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: '900',
        color: '#fff'
    },
    subtitle: {
        color: '#94A3B8',
        marginTop: 4
    },

    list: { paddingBottom: SPACING.xxl },

    card: {
        borderRadius: RADIUS.lg,
        marginBottom: SPACING.md,
        padding: SPACING.md,
        borderWidth: 1,
        borderColor: 'rgba(148,163,184,0.1)'
    },

    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.md
    },

    leftHeader: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center'
    },

    taskId: {
        color: '#fff',
        fontWeight: '700'
    },

    date: {
        color: '#94A3B8',
        fontSize: 11
    },

    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20
    },

    metrics: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.md
    },

    metricBox: { alignItems: 'center', flex: 1 },

    metricLabel: {
        color: '#94A3B8',
        fontSize: 11
    },

    metricValue: {
        color: '#fff',
        fontWeight: '800'
    },

    qualityRow: {
        marginBottom: SPACING.md,
        gap: 8
    },

    qualityBox: {},

    qualityText: {
        color: '#94A3B8',
        fontSize: 11,
        marginBottom: 2
    },

    qualityBar: {
        height: 6,
        borderRadius: 10
    },

    summary: {
        color: '#CBD5F5',
        fontSize: 12,
        marginBottom: SPACING.md
    },

    btn: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        borderTopWidth: 1,
        borderTopColor: 'rgba(148,163,184,0.1)',
        paddingTop: SPACING.sm
    },

    btnText: {
        color: '#A855F7',
        fontWeight: '700'
    }
});