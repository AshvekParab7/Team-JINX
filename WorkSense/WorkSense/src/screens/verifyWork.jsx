import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { analyzeWork } from '../services/aiService';


export default function VerifyWork() {

    const [before, setBefore] = useState(null);
    const [after, setAfter] = useState(null);
    const [result, setResult] = useState("");

    const pickImage = async (setFunc) => {
        const res = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.5,
        });

        if (!res.canceled) {
            setFunc(res.assets[0].uri);
        }
    };

    const runAI = async () => {
        if (!before || !after) return;

        const res = await analyzeWork(before, after);
        setResult(res);

        // send to admin
        global.verificationResults = global.verificationResults || [];
        global.verificationResults.push({
            before,
            after,
            result: res,
            time: new Date().toLocaleTimeString()
        });
    };

    return (
        <View style={{ padding: 20 }}>
            <Text style={{ fontSize: 22, color: 'white' }}>AI Work Verification</Text>

            <TouchableOpacity onPress={() => pickImage(setBefore)}>
                <Text style={{ color: 'cyan' }}>Upload BEFORE</Text>
            </TouchableOpacity>

            {before && <Image source={{ uri: before }} style={{ height: 120 }} />}

            <TouchableOpacity onPress={() => pickImage(setAfter)}>
                <Text style={{ color: 'cyan' }}>Upload AFTER</Text>
            </TouchableOpacity>

            {after && <Image source={{ uri: after }} style={{ height: 120 }} />}

            <TouchableOpacity onPress={runAI}>
                <Text style={{ color: 'yellow', marginTop: 10 }}>Run AI</Text>
            </TouchableOpacity>

            <Text style={{ color: 'white', marginTop: 10 }}>{result}</Text>
        </View>
    );
}