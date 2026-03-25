import { useEffect, useRef, useState } from 'react';
import {
    View, Text, StyleSheet,
    TouchableOpacity, Dimensions, ScrollView
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Car, Map, List, X, Activity, Navigation } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function LiveMapScreen() {
    const mapRef = useRef(null);

    const [vehicles, setVehicles] = useState([]);
    const [paths, setPaths] = useState({});
    const [viewMode, setViewMode] = useState('map');
    const [selected, setSelected] = useState(null);

    // 🔥 INITIAL DATA
    useEffect(() => {
        const initial = [
            { id: 1, name: "GA-01-TR-1122", driver: "Ramesh", status: "active", speed: 30, lat: 15.4909, lng: 73.8278 },
            { id: 2, name: "GA-02-TR-8899", driver: "Suresh", status: "idle", speed: 0, lat: 15.5910, lng: 73.8087 },
            { id: 3, name: "GA-03-TR-4455", driver: "Amit", status: "active", speed: 20, lat: 15.2993, lng: 73.9850 }
        ];

        setVehicles(initial);

        const initialPaths = {};
        initial.forEach(v => {
            initialPaths[v.id] = [{ latitude: v.lat, longitude: v.lng }];
        });
        setPaths(initialPaths);
    }, []);

    // 🔥 SMOOTH MOVEMENT
    useEffect(() => {
        const interval = setInterval(() => {
            setVehicles(prev =>
                prev.map(v => {
                    // Only move active vehicles
                    if (v.status === 'idle') return v;

                    const targetLat = v.lat + (Math.random() - 0.5) * 0.002;
                    const targetLng = v.lng + (Math.random() - 0.5) * 0.002;

                    return {
                        ...v,
                        lat: v.lat + (targetLat - v.lat) * 0.15,
                        lng: v.lng + (targetLng - v.lng) * 0.15,
                        speed: Math.max(5, v.speed + (Math.random() * 5 - 2))
                    };
                })
            );

            setPaths(prev => {
                const updated = {};
                vehicles.forEach(v => {
                    const oldPath = prev[v.id] || [];
                    const newPath = [...oldPath, { latitude: v.lat, longitude: v.lng }];
                    if (newPath.length > 25) newPath.shift();
                    updated[v.id] = newPath;
                });
                return updated;
            });
            
            // Update selected vehicle data in real-time
            if (selected) {
                setSelected(vehicles.find(v => v.id === selected.id));
            }

        }, 500);

        return () => clearInterval(interval);
    }, [vehicles, selected]);

    return (
        <View style={styles.container}>
            {/* 🔥 HEADER */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>LIVE COMMAND</Text>
                    <Text style={styles.subtitle}>Real-time Fleet Monitoring</Text>
                </View>
                <View style={styles.statusBadge}>
                    <Activity color="#22C55E" size={16} />
                    <Text style={styles.statusBadgeText}>Live</Text>
                </View>
            </View>

            {/* 🔥 TOGGLE */}
            <View style={styles.toggle}>
                <TouchableOpacity
                    style={[styles.btn, viewMode === 'map' && styles.activeBtn]}
                    onPress={() => setViewMode('map')}
                >
                    <Map color={viewMode === 'map' ? "#fff" : "#94A3B8"} size={16} />
                    <Text style={[styles.text, viewMode === 'map' && styles.activeText]}>MAP VIEW</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.btn, viewMode === 'list' && styles.activeBtn]}
                    onPress={() => setViewMode('list')}
                >
                    <List color={viewMode === 'list' ? "#fff" : "#94A3B8"} size={16} />
                    <Text style={[styles.text, viewMode === 'list' && styles.activeText]}>LIST VIEW</Text>
                </TouchableOpacity>
            </View>

            {/* 🗺 MAP VIEW */}
            {viewMode === 'map' && (
                <View style={styles.mapContainer}>
                    <MapView
                        ref={mapRef}
                        style={styles.map}
                        initialRegion={{
                            latitude: 15.2993,
                            longitude: 73.9850,
                            latitudeDelta: 0.1,
                            longitudeDelta: 0.1,
                        }}
                    >
                        {/* ROUTE TRAILS */}
                        {Object.keys(paths).map(id => (
                            <Polyline
                                key={id}
                                coordinates={paths[id]}
                                strokeColor="rgba(2, 132, 199, 0.5)"
                                strokeWidth={4}
                            />
                        ))}

                        {/* VEHICLES */}
                        {vehicles.map(v => {
                            const isActive = v.status === 'active';
                            const isSelected = selected?.id === v.id;
                            
                            return (
                                <Marker
                                    key={v.id}
                                    coordinate={{ latitude: v.lat, longitude: v.lng }}
                                    onPress={() => setSelected(v)}
                                >
                                    <View style={styles.markerContainer}>
                                        {/* Light blue soft shadow/glow under the car */}
                                        <View style={styles.markerShadow} />
                                        
                                        {/* Circular Car Icon */}
                                        <View style={[styles.markerCircle, isSelected && styles.markerSelected, !isActive && styles.markerIdle]}>
                                            <View style={styles.markerDot} />
                                            <Car color="#fff" size={18} style={{ marginTop: 2 }} />
                                        </View>
                                    </View>
                                </Marker>
                            );
                        })}
                    </MapView>

                    {/* 🔥 FLOATING BOTTOM PANEL */}
                    <View style={styles.bottomOverlay}>
                        {selected ? (
                            <View style={styles.detailCard}>
                                <View style={styles.cardHeader}>
                                    <View>
                                        <Text style={styles.panelTitle}>{selected.name}</Text>
                                        <Text style={styles.panelSubtitle}>Driver: {selected.driver}</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => setSelected(null)} style={styles.closeBtn}>
                                        <X color="#94A3B8" size={20} />
                                    </TouchableOpacity>
                                </View>
                                
                                <View style={styles.statsRow}>
                                    <View style={styles.statBox}>
                                        <Text style={styles.statLabel}>STATUS</Text>
                                        <Text style={[styles.statValue, { color: selected.status === 'active' ? '#22C55E' : '#F59E0B' }]}>
                                            {selected.status.toUpperCase()}
                                        </Text>
                                    </View>
                                    <View style={styles.statBox}>
                                        <Text style={styles.statLabel}>SPEED</Text>
                                        <Text style={styles.statValue}>{selected.speed.toFixed(0)} km/h</Text>
                                    </View>
                                    <View style={styles.statBox}>
                                        <Text style={styles.statLabel}>COORDS</Text>
                                        <Text style={styles.statValue}>{selected.lat.toFixed(2)}, {selected.lng.toFixed(2)}</Text>
                                    </View>
                                </View>
                            </View>
                        ) : (
                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryTitle}>Fleet Overview</Text>
                                <View style={styles.summaryStats}>
                                    <View style={styles.summaryPill}>
                                        <View style={[styles.dot, { backgroundColor: '#22C55E' }]} />
                                        <Text style={styles.summaryText}>{vehicles.filter(v => v.status === 'active').length} Active</Text>
                                    </View>
                                    <View style={styles.summaryPill}>
                                        <View style={[styles.dot, { backgroundColor: '#F59E0B' }]} />
                                        <Text style={styles.summaryText}>{vehicles.filter(v => v.status === 'idle').length} Idle</Text>
                                    </View>
                                </View>
                            </View>
                        )}
                    </View>
                </View>
            )}

            {/* 📋 LIST VIEW */}
            {viewMode === 'list' && (
                <ScrollView contentContainerStyle={styles.listContainer}>
                    {vehicles.map(v => (
                        <TouchableOpacity key={v.id} style={styles.listCard} onPress={() => {
                            setSelected(v);
                            setViewMode('map');
                        }}>
                            <View style={[styles.listIcon, v.status === 'idle' && { backgroundColor: '#F59E0B' }]}>
                                <Car color="#fff" size={20} />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.name}>{v.name}</Text>
                                <Text style={styles.driver}>Driver: {v.driver}</Text>
                                <Text style={styles.coords}>
                                    <Navigation color="#38BDF8" size={10} /> {v.lat.toFixed(4)}, {v.lng.toFixed(4)}
                                </Text>
                            </View>

                            <View style={styles.right}>
                                <Text style={styles.speed}>{v.speed.toFixed(0)} <Text style={{fontSize: 10, color: '#94A3B8'}}>km/h</Text></Text>
                                <Text style={[styles.status, v.status === 'idle' && { color: '#F59E0B' }]}>
                                    {v.status.toUpperCase()}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            )}
        </View>
    );
}

/* 🎨 STYLES */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },

    header: { 
        padding: 20, 
        paddingTop: 50, 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
    },
    title: { color: '#fff', fontSize: 24, fontWeight: '900', letterSpacing: 1 },
    subtitle: { color: '#94A3B8', fontSize: 13, marginTop: 4 },
    statusBadge: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: 'rgba(34, 197, 94, 0.2)', 
        paddingHorizontal: 12, 
        paddingVertical: 6, 
        borderRadius: 20 
    },
    statusBadgeText: { color: '#22C55E', fontWeight: 'bold', marginLeft: 6, fontSize: 12 },

    toggle: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 15 },
    btn: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#1E293B',
        borderRadius: 12,
        marginHorizontal: 5
    },
    activeBtn: { backgroundColor: '#0284C7' },
    text: { color: '#94A3B8', marginLeft: 8, fontWeight: '600', fontSize: 13 },
    activeText: { color: '#fff' },

    mapContainer: { flex: 1, overflow: 'hidden', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    map: { ...StyleSheet.absoluteFillObject },

    // 🔴 NEW CIRCULAR MARKER STYLES
    markerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 50,
        height: 50,
    },
    markerShadow: {
        position: 'absolute',
        bottom: 2,
        width: 24,
        height: 8,
        borderRadius: 12,
        backgroundColor: 'rgba(2, 132, 199, 0.5)',
    },
    markerCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#0F172A',
        borderWidth: 2.5,
        borderColor: '#0284C7',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    markerSelected: { 
        borderColor: '#22C55E', 
        transform: [{ scale: 1.15 }] 
    },
    markerIdle: { 
        borderColor: '#F59E0B' 
    },
    markerDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#fff',
        position: 'absolute',
        top: 6,
    },

    // Bottom Overlay Cards
    bottomOverlay: { position: 'absolute', bottom: 20, left: 20, right: 20 },
    
    summaryCard: {
        backgroundColor: '#1E293B',
        padding: 20,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
    summaryTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
    summaryStats: { flexDirection: 'row', gap: 15 },
    summaryPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0F172A', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
    summaryText: { color: '#E2E8F0', fontWeight: '600' },

    detailCard: {
        backgroundColor: '#1E293B',
        padding: 20,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
    panelTitle: { color: '#fff', fontWeight: '900', fontSize: 20 },
    panelSubtitle: { color: '#94A3B8', marginTop: 4, fontSize: 14 },
    closeBtn: { backgroundColor: '#0F172A', padding: 8, borderRadius: 20 },
    
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0F172A', padding: 15, borderRadius: 16 },
    statBox: { alignItems: 'flex-start' },
    statLabel: { color: '#64748B', fontSize: 10, fontWeight: 'bold', marginBottom: 4 },
    statValue: { color: '#fff', fontSize: 14, fontWeight: 'bold' },

    // List View
    listContainer: { padding: 20, paddingBottom: 50 },
    listCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#0284C7'
    },
    listIcon: { backgroundColor: '#0284C7', padding: 12, borderRadius: 12, marginRight: 15 },
    name: { color: '#fff', fontWeight: 'bold', fontSize: 16, marginBottom: 2 },
    driver: { color: '#94A3B8', fontSize: 13, marginBottom: 4 },
    coords: { color: '#38BDF8', fontSize: 12 },
    right: { alignItems: 'flex-end' },
    speed: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
    status: { color: '#22C55E', fontSize: 12, fontWeight: 'bold', marginTop: 4 },
});