import React, { useMemo, useState } from "react";
import { Box, Button, Center, Heading, HStack, Text, VStack, Badge } from "native-base";
import { formatHms } from "../utils/time";
import { useDailyTimer } from "../hooks/useDailyTimer";
import { useStreakStats } from "../hooks/useStreakStats";

export default function HomeScreen() {
  // When timer completes we bump this key to refresh streak stats from DB
  const [refreshKey, setRefreshKey] = useState(0);

  const { todayComplete, currentStreak, bestStreak, totalCompletedDays } =
    useStreakStats(refreshKey);

  const onCompleted = () => setRefreshKey((k) => k + 1);

  const timer = useDailyTimer(onCompleted);

  const timeLabel = useMemo(() => formatHms(timer.displayRemaining), [timer.displayRemaining]);

  return (
    <Center flex={1} px={6}>
      <VStack space={6} w="100%" maxW="420px">
        <VStack space={2} alignItems="center">
          <Heading size="lg">Daily Study Timer</Heading>
          <HStack space={2} alignItems="center">
            {todayComplete ? (
              <Badge colorScheme="success" variant="solid">
                Today: Complete
              </Badge>
            ) : (
              <Badge colorScheme="warning" variant="subtle">
                Today: Not complete
              </Badge>
            )}
          </HStack>
        </VStack>

        <Box borderWidth={1} borderRadius="xl" p={6}>
          <VStack space={3} alignItems="center">
            <Text fontSize="6xl" fontWeight="700">
              {timeLabel}
            </Text>
            <Text color="coolGray.500">
              Goal: {formatHms(timer.goalSeconds)}
            </Text>

            <HStack space={3} mt={2}>
              {!timer.isRunning ? (
                <Button onPress={timer.start} flex={1}>
                  Start
                </Button>
              ) : (
                <Button onPress={timer.pause} flex={1} colorScheme="amber">
                  Pause
                </Button>
              )}
              <Button onPress={timer.reset} flex={1} variant="outline">
                Reset
              </Button>
            </HStack>

            {todayComplete ? (
              <Text mt={2} color="green.600" fontWeight="600">
                Nice — you hit your hour today.
              </Text>
            ) : (
              <Text mt={2} color="coolGray.600">
                Run the timer to zero to mark today complete.
              </Text>
            )}
          </VStack>
        </Box>

        <Box borderWidth={1} borderRadius="xl" p={5}>
          <VStack space={3}>
            <Heading size="sm">Stats</Heading>
            <HStack justifyContent="space-between">
              <Text>Current streak</Text>
              <Text fontWeight="700">{currentStreak}</Text>
            </HStack>
            <HStack justifyContent="space-between">
              <Text>Best streak</Text>
              <Text fontWeight="700">{bestStreak}</Text>
            </HStack>
            <HStack justifyContent="space-between">
              <Text>Total completed days</Text>
              <Text fontWeight="700">{totalCompletedDays}</Text>
            </HStack>
          </VStack>
        </Box>
      </VStack>
    </Center>
  );
}