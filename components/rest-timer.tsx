import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";

export interface RestTimerProps {
  /** Default countdown duration in seconds (PDF recommends 1 minute rest). */
  defaultSeconds?: number;
}

async function playFinishSound() {
  try {
    const { sound } = await Audio.Sound.createAsync(
      { uri: "https://assets.mixkit.co/active_storage/sfx/2869-magical-chime.mp3" },
      { shouldPlay: true }
    );
    await sound.playAsync();
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinishAndNotReset) {
        sound.unloadAsync();
      }
    });
  } catch {
    // Fallback to haptics only if sound fails (e.g. offline)
  }
}

export function RestTimer({ defaultSeconds = 60 }: RestTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
    setSecondsLeft(null);
  }, []);

  const start = useCallback(() => {
    stop();
    setSecondsLeft(defaultSeconds);
    setIsRunning(true);
  }, [defaultSeconds, stop]);

  const onFinish = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    playFinishSound();
    setIsRunning(false);
    setSecondsLeft(null);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isRunning || secondsLeft === null) return;

    if (secondsLeft <= 0) {
      onFinish();
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null || prev <= 1) {
          onFinish();
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, secondsLeft, onFinish]);

  const label =
    secondsLeft !== null
      ? `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`
      : "Rest (1 min)";

  return (
    <View
      className="absolute bottom-6 left-4 right-4 items-center"
      pointerEvents="box-none"
    >
      <Pressable
        onPress={start}
        className="rounded-2xl bg-amber-500 px-6 py-4 active:bg-amber-600"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Text className="text-center font-semibold text-zinc-900">
          {isRunning ? label : "Tap for 1 min rest"}
        </Text>
      </Pressable>
    </View>
  );
}
