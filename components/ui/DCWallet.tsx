import React, { useState } from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet, Dimensions } from "react-native";
import { Plus, X, Trophy } from "lucide-react-native";
import { activeTheme } from "../../constants/themes";
import { formatSocialNumber } from "../../utils/formatters";

const { width } = Dimensions.get("window");

interface DCWalletProps {
  userId: string;
  balance: number;
  showAddButton?: boolean;
  style?: object;
}

export function DCWallet({ userId, balance, showAddButton = false, style = {} }: DCWalletProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleAddDC = () => {
    setIsAnimating(true);
    setShowModal(true);
    setTimeout(() => setIsAnimating(false), 1000);
  };

  const PurchaseOption = ({ amount, price, bonus }: { amount: number; price: number; bonus?: string }) => (
    <TouchableOpacity
      style={styles.purchaseOption}
      onPress={() => setShowModal(false)}
      activeOpacity={0.7}
    >
      <Text style={styles.dcAmount}>{formatSocialNumber(amount)} DC</Text>
      <Text style={styles.price}>€{price.toFixed(2)}</Text>
      {bonus && <Text style={styles.bonus}>{bonus}</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={[
          styles.walletButton,
          isAnimating && styles.animating
        ]}
        onPress={() => showAddButton && handleAddDC()}
        activeOpacity={0.8}
      >
        <View style={styles.dcContainer}>
          <Trophy size={16} color={activeTheme.colors.primary} fill={activeTheme.colors.primary} />
          <Text style={styles.balance}>{formatSocialNumber(balance)}</Text>
        </View>
      </TouchableOpacity>

      {showAddButton && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddDC}
        >
          <Plus color={activeTheme.colors.primary} size={12} />
        </TouchableOpacity>
      )}

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowModal(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Purchase DC</Text>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                style={styles.closeButton}
              >
                <X color={activeTheme.colors.text} size={24} />
              </TouchableOpacity>
            </View>

            <View style={styles.optionsGrid}>
              <PurchaseOption amount={100} price={10} />
              <PurchaseOption amount={250} price={25} />
              <PurchaseOption amount={500} price={50} bonus="Popular" />
              <PurchaseOption amount={1000} price={100} bonus="+10% Bonus" />
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  walletButton: {
    backgroundColor: activeTheme.colors.accent,
    borderRadius: 22,
    height: 30,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    backdropFilter: "blur(10px)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  animating: {
    opacity: 0.7,
  },
  dcContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  balance: {
    color: "white",
    fontSize: 18,
    fontWeight: "800",
  },
  addButton: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 20,
    width: width - 40,
    maxWidth: 400,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: activeTheme.colors.text,
  },
  closeButton: {
    padding: 8,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  purchaseOption: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
  },
  dcAmount: {
    color: "#DA972E",
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 4,
  },
  price: {
    color: activeTheme.colors.subtext,
    fontSize: 14,
  },
  bonus: {
    marginTop: 4,
    backgroundColor: activeTheme.colors.primary,
    color: "white",
    fontSize: 10,
    fontWeight: "700",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
    textTransform: "uppercase",
  },
  cancelButton: {
    backgroundColor: activeTheme.colors.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  cancelText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});