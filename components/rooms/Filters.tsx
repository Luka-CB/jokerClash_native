import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import useFilterStore from "@/store/filterStore";
import { useAuthStore } from "@/store/authStore";

export default function Filters() {
  const { usersOnline } = useAuthStore();
  const { showFilterOptions, checkedFilters, setCheckedFilters } =
    useFilterStore();

  if (!showFilterOptions) return null;

  const hasAnyFilter =
    checkedFilters.classic ||
    checkedFilters.nines ||
    checkedFilters.betting ||
    checkedFilters.public ||
    checkedFilters.private ||
    checkedFilters.chat ||
    checkedFilters.penalties["200"] ||
    checkedFilters.penalties["500"] ||
    checkedFilters.penalties["900"];

  const clearAllFilters = () => {
    setCheckedFilters({
      classic: false,
      nines: false,
      betting: false,
      public: false,
      private: false,
      chat: false,
      penalties: {
        "200": false,
        "500": false,
        "900": false,
      },
      hideDummyRooms: checkedFilters.hideDummyRooms,
    });
  };

  return (
    <View className="bg-gray-900 border-b border-gray-800">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingVertical: 12,
          gap: 10,
        }}
      >
        {/* Classic */}
        <TouchableOpacity
          onPress={() =>
            setCheckedFilters({
              ...checkedFilters,
              classic: !checkedFilters.classic,
            })
          }
          className={`px-4 py-2 rounded-full border ${
            checkedFilters.classic
              ? "bg-primary-500 border-primary-500"
              : "border-gray-700 bg-gray-800"
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              checkedFilters.classic ? "text-gray-950" : "text-gray-300"
            }`}
          >
            Classic
          </Text>
        </TouchableOpacity>

        {/* Nines */}
        <TouchableOpacity
          onPress={() =>
            setCheckedFilters({
              ...checkedFilters,
              nines: !checkedFilters.nines,
            })
          }
          className={`px-4 py-2 rounded-full border ${
            checkedFilters.nines
              ? "bg-primary-500 border-primary-500"
              : "border-gray-700 bg-gray-800"
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              checkedFilters.nines ? "text-gray-950" : "text-gray-300"
            }`}
          >
            Nines
          </Text>
        </TouchableOpacity>

        {/* Betting */}
        <TouchableOpacity
          onPress={() =>
            setCheckedFilters({
              ...checkedFilters,
              betting: !checkedFilters.betting,
            })
          }
          className={`px-4 py-2 rounded-full border ${
            checkedFilters.betting
              ? "bg-primary-500 border-primary-500"
              : "border-gray-700 bg-gray-800"
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              checkedFilters.betting ? "text-gray-950" : "text-gray-300"
            }`}
          >
            Bet
          </Text>
        </TouchableOpacity>

        {/* Public */}
        <TouchableOpacity
          onPress={() =>
            setCheckedFilters({
              ...checkedFilters,
              public: !checkedFilters.public,
            })
          }
          className={`px-4 py-2 rounded-full border ${
            checkedFilters.public
              ? "bg-primary-500 border-primary-500"
              : "border-gray-700 bg-gray-800"
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              checkedFilters.public ? "text-gray-950" : "text-gray-300"
            }`}
          >
            Public
          </Text>
        </TouchableOpacity>

        {/* Private */}
        <TouchableOpacity
          onPress={() =>
            setCheckedFilters({
              ...checkedFilters,
              private: !checkedFilters.private,
            })
          }
          className={`px-4 py-2 rounded-full border ${
            checkedFilters.private
              ? "bg-primary-500 border-primary-500"
              : "border-gray-700 bg-gray-800"
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              checkedFilters.private ? "text-gray-950" : "text-gray-300"
            }`}
          >
            Private
          </Text>
        </TouchableOpacity>

        {/* Chat - only show if users > 100 */}
        {usersOnline.length > 100 && (
          <TouchableOpacity
            onPress={() =>
              setCheckedFilters({
                ...checkedFilters,
                chat: !checkedFilters.chat,
              })
            }
            className={`px-4 py-2 rounded-full border ${
              checkedFilters.chat
                ? "bg-primary-500 border-primary-500"
                : "border-gray-700 bg-gray-800"
            }`}
          >
            <Text
              className={`text-sm font-medium ${
                checkedFilters.chat ? "text-gray-950" : "text-gray-300"
              }`}
            >
              Chat
            </Text>
          </TouchableOpacity>
        )}

        {/* Penalties - separator */}
        <View className="border-l border-gray-700 mx-2" />

        {/* Penalty 200 */}
        <TouchableOpacity
          onPress={() =>
            setCheckedFilters({
              ...checkedFilters,
              penalties: {
                ...checkedFilters.penalties,
                "200": !checkedFilters.penalties["200"],
              },
            })
          }
          className={`px-4 py-2 rounded-full border ${
            checkedFilters.penalties["200"]
              ? "bg-primary-500 border-primary-500"
              : "border-gray-700 bg-gray-800"
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              checkedFilters.penalties["200"]
                ? "text-gray-950"
                : "text-gray-300"
            }`}
          >
            200
          </Text>
        </TouchableOpacity>

        {/* Penalty 500 */}
        <TouchableOpacity
          onPress={() =>
            setCheckedFilters({
              ...checkedFilters,
              penalties: {
                ...checkedFilters.penalties,
                "500": !checkedFilters.penalties["500"],
              },
            })
          }
          className={`px-4 py-2 rounded-full border ${
            checkedFilters.penalties["500"]
              ? "bg-primary-500 border-primary-500"
              : "border-gray-700 bg-gray-800"
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              checkedFilters.penalties["500"]
                ? "text-gray-950"
                : "text-gray-300"
            }`}
          >
            500
          </Text>
        </TouchableOpacity>

        {/* Penalty 900 */}
        <TouchableOpacity
          onPress={() =>
            setCheckedFilters({
              ...checkedFilters,
              penalties: {
                ...checkedFilters.penalties,
                "900": !checkedFilters.penalties["900"],
              },
            })
          }
          className={`px-4 py-2 rounded-full border ${
            checkedFilters.penalties["900"]
              ? "bg-primary-500 border-primary-500"
              : "border-gray-700 bg-gray-800"
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              checkedFilters.penalties["900"]
                ? "text-gray-950"
                : "text-gray-300"
            }`}
          >
            900
          </Text>
        </TouchableOpacity>

        {/* Clear filters button */}
        {hasAnyFilter && (
          <>
            <View className="border-l border-gray-700 mx-2" />
            <TouchableOpacity
              onPress={clearAllFilters}
              className="px-4 py-2 rounded-full border border-danger-500 bg-danger-500/10"
            >
              <Text className="text-sm font-medium text-danger-400">
                Clear All ✕
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}
