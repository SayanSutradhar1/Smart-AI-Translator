import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  TouchableWithoutFeedback,
  Dimensions,
  ScrollView,
  Alert,
  ToastAndroid,
} from "react-native";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { setStringAsync } from "expo-clipboard";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Link } from "expo-router";

// NOTE: This component uses nativewind for styling (Tailwind classes in className props).
// Make sure you have nativewind configured in your Expo project.
// Example: https://www.nativewind.dev/

const LANGUAGES: string[] = [
  "english",
  "hindi",
  "spanish",
  "french",
  "german",
  "chinese",
  "bengali",
  "gujarati",
  "malayalam",
  "tamil",
  "telugu",
  "urdu",
  "japanese",
  "arabic",
  "portuguese",
  "italian",
  "russian",
  "turkish",
  "korean",
  "dutch",
  "swedish",
  "polish",
  "thai",
  "vietnamese",
  "indonesian",
  "greek",
  "czech",
  "hungarian",
  "romanian",
  "slovak",
  "ukrainian",
  "finnish",
  "norwegian",
  "danish",
  "hebrew",
  "swahili",
  "filipino",
];

export default function Index() {
  const [targetLang, setTargetLang] = useState(LANGUAGES[1]);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLangModalOpen, setLangModalOpen] = useState(false);
  const [languages, setLanguages] = useState(LANGUAGES);

  // Animations
  const translateBtnAnim = useRef(new Animated.Value(0)).current; // scale
  const resultCardY = useRef(new Animated.Value(40)).current;
  const resultCardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // entrance animation for result card when output changes
    if (output) {
      Animated.parallel([
        Animated.timing(resultCardY, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(resultCardOpacity, {
          toValue: 1,
          duration: 360,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(resultCardY, {
          toValue: 40,
          duration: 240,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(resultCardOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [output]);

  function pulseButton() {
    translateBtnAnim.setValue(0);
    Animated.sequence([
      Animated.timing(translateBtnAnim, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.timing(translateBtnAnim, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start();
  }

  const handleTranslate = async () => {
    if (!input.trim()) return;
    pulseButton();
    setLoading(true);
    console.log({
      text: input,
      target_langugae: targetLang,
    });

    try {
      const response = await axios.post(
        `${process.env.EXPO_PUBLIC_API_URL}/translate`,
        {
          text: input,
          target_language: targetLang,
        }
      );

      if (response.status === 200) {
        setOutput(response.data.translated_text);
      } else {
        console.log(response);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  function openLangSelector() {
    setLangModalOpen(true);
  }

  function pickLanguage(lang: string) {
    setTargetLang(lang);
    setLangModalOpen(false);
  }

  function handleModalClose() {
    setLangModalOpen(false);
    setLanguages(LANGUAGES);
  }

  const translateBtnScale = translateBtnAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.96],
  });

  const handleCopyToClipboard = async () => {
    try {
      if (Platform.OS === "web") {
        navigator.clipboard.writeText(output);
      } else if (Platform.OS === "android") {
        await setStringAsync(output);
        ToastAndroid.show("Copied to clipboard!", ToastAndroid.TOP);
      } else {
        await setStringAsync(output);
        Alert.alert("Copied to clipboard!");
      }
    } catch (error) {
      Alert.alert("Failed to copy to clipboard.");
      console.log(error);
    }
  };

  const width = Platform.OS === "web" ? 480 : Dimensions.get("screen").width;

  return (
    <SafeAreaProvider>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className={`flex-1 bg-neutral-900 justify-center w-[${width}px] pt-12`}
        >
          <View className="flex-1 p-6">
            {/* Header */}
            <View className="mt-6 flex-row items-center justify-between">
              <View>
                <Text className="text-2xl font-extrabold text-white">
                  Smart AI Translator
                </Text>
                <Text className="text-sm text-neutral-300 mt-1">
                  Instant, fluid translations
                </Text>
              </View>
              <Link asChild href={"https://github.com/SayanSutradhar1/Smart-AI-Translator"} className="flex-row items-center">
                <TouchableOpacity
                  activeOpacity={0.8}
                  className="p-2 rounded-full bg-white/6"
                >
                  <Ionicons name="logo-github" size={20} color="#fff" />
                </TouchableOpacity>
              </Link>
            </View>

            {/* Language selectors */}
            <View className="mt-6 bg-white/3 rounded-2xl p-3 flex-row items-center justify-between">
              <TouchableOpacity
                onPress={() => openLangSelector()}
                className="flex-1 pl-2"
              >
                <Text className="text-xs text-neutral-300 text-right">To</Text>
                <View className="flex-row items-center justify-between">
                  <Text className="text-white text-base font-semibold text-right">
                    {targetLang.toUpperCase().charAt(0) + targetLang.slice(1)}
                  </Text>
                  <MaterialIcons
                    name="keyboard-arrow-down"
                    size={20}
                    color="#d1d5db"
                  />
                </View>
              </TouchableOpacity>
            </View>

            {/* Input area */}
            <View className="mt-6 bg-white/4 rounded-2xl p-4">
              <Text className="text-sm text-neutral-300">Enter text</Text>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Type or paste text to translate"
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={4}
                className="text-white text-base mt-2 min-h-52 bg-white/5 rounded-xl px-4 py-2 mb-4"
                style={{ textAlignVertical: "top" }}
              />

              <View className="mt-4 flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <TouchableOpacity
                    onPress={() => {
                      setInput("");
                      setOutput("");
                      handleModalClose()
                    }}
                    className="p-2 rounded-lg bg-white/6"
                  >
                    <Ionicons name="trash" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>

                <Animated.View
                  style={{ transform: [{ scale: translateBtnScale }] }}
                >
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={handleTranslate}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 shadow-lg"
                    disabled={loading}
                  >
                    <View className="flex-row items-center">
                      <Text className="text-white font-semibold mr-2">
                        {loading ? "Translating..." : "Translate"}
                      </Text>
                      <Ionicons
                        name="arrow-forward-circle"
                        size={20}
                        color="#fff"
                      />
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </View>

            {/* Result card */}
            <Animated.View
              style={{
                transform: [{ translateY: resultCardY }],
                opacity: resultCardOpacity,
              }}
              className="mt-2 bg-white/5 rounded-2xl p-4"
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-neutral-300">Result</Text>
                <View className="flex-row items-center">
                  <TouchableOpacity
                    onPress={handleCopyToClipboard}
                    className="p-2 rounded-lg bg-white/6 mr-2"
                  >
                    <MaterialIcons name="content-copy" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>

              <Text className="text-white mt-3 text-base">
                {output || "Translation will appear here"}
              </Text>
            </Animated.View>

            {/* Language modal */}
            <Modal visible={isLangModalOpen} transparent animationType="fade">
              <TouchableWithoutFeedback onPress={() => setLangModalOpen(false)}>
                <View className="flex-1 bg-black/50 justify-end">
                  <Animated.View
                    className="bg-neutral-900 rounded-t-3xl p-4"
                    style={{ maxHeight: "60%" }}
                  >
                    <View className="flex-row items-center justify-between mb-3">
                      <Text className="text-lg text-white font-semibold">
                        Choose language
                      </Text>
                      <TouchableOpacity
                        onPress={() => setLangModalOpen(false)}
                        className="p-2"
                      >
                        <MaterialIcons name="close" size={24} color="#9ca3af" />
                      </TouchableOpacity>
                    </View>

                    <TextInput 
                      placeholder="Search language"
                      placeholderTextColor="#6b7280"
                      className="bg-white/5 rounded-xl px-4 py-2 mb-4 text-white"
                      onChangeText={(text) => {
                        const filtered = LANGUAGES.filter((l) =>
                          l.startsWith(text.trim().toLowerCase())
                        );
                        setLanguages(filtered);
                      }}
                    />

                    <FlatList
                      data={languages}
                      showsVerticalScrollIndicator={false}
                      keyExtractor={(l) => l}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          onPress={() => pickLanguage(item)}
                          className="py-3 border-b border-white/4"
                        >
                          <Text className="text-white text-base">
                            {item.toUpperCase().charAt(0) + item.slice(1)}
                          </Text>
                        </TouchableOpacity>
                      )}
                    />
                  </Animated.View>
                </View>
              </TouchableWithoutFeedback>
            </Modal>
          </View>
        </KeyboardAvoidingView>
      </ScrollView>
    </SafeAreaProvider>
  );
}
