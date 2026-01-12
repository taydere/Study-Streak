import React, { useEffect } from "react";
import { NativeBaseProvider } from "native-base";
import { SafeAreaView } from "react-native";
import HomeScreen from "./src/screens/HomeScreen";
import { initDb } from "./src/db/schema";

export default function App() {
  useEffect(() => {
    initDb().catch((err) => {
      console.error("Database initialization error:", err);
    });
  }, []);

  return (
    <NativeBaseProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <HomeScreen />
      </SafeAreaView>
    </NativeBaseProvider>
  );
}
