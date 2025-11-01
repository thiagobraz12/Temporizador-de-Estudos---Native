import React from "react";
import { SafeAreaView, StyleSheet } from "react-native";
import StudyTimer from "./components/StudyTimer";

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StudyTimer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f1724",
  },
});

