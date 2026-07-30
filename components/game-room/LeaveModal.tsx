import React from "react";
import { View, Text, StyleSheet, Pressable, Modal } from "react-native";

interface LeaveModalProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const LeaveModal: React.FC<LeaveModalProps> = ({
  visible,
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Leave Permanently?</Text>
          <Text style={styles.message}>
            This is permanent. You will be removed from the room and cannot
            rejoin this game.
          </Text>
          <View style={styles.btns}>
            <Pressable
              style={[styles.btn, styles.cancelBtn]}
              onPress={onCancel}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.confirmBtn]}
              onPress={onConfirm}
            >
              <Text style={styles.confirmText}>Leave for good</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  modal: {
    backgroundColor: "#0d3a26",
    borderColor: "#7fcfa8",
    borderWidth: 1,
    borderRadius: 16,
    padding: 22,
    width: 300,
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
  },
  message: {
    color: "#cbeede",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 18,
  },
  btns: {
    flexDirection: "row",
    gap: 12,
  },
  btn: {
    paddingHorizontal: 26,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cancelBtn: {
    backgroundColor: "#2b4d3f",
  },
  confirmBtn: {
    backgroundColor: "#e41639",
  },
  cancelText: {
    color: "#fff",
    fontWeight: "700",
  },
  confirmText: {
    color: "#fff",
    fontWeight: "800",
  },
});

export default LeaveModal;
