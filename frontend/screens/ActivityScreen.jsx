import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Swipeable } from 'react-native-gesture-handler';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#fefae0',
  secondary: '#606c38',
  accent: '#dda15e',
  darkGreen: '#283618',
  warmBrown: '#bc6c25',
  inactive: '#9ca3af',
  shadow: 'rgba(40, 54, 24, 0.15)',
  completed: '#22c55e',
  pending: '#ef4444',
  scheduled: '#fbbf24',
};

const dummyActivities = [
  { id: 1, type: 'Plowing', crop: 'Wheat', date: '2025-09-18', status: 'Completed', notes: 'Field plowed with tractor. Ready for sowing.' },
  { id: 2, type: 'Sowing', crop: 'Corn', date: '2025-09-19', status: 'Pending', notes: 'Prepare seeds and irrigation system.' },
  { id: 3, type: 'Irrigation', crop: 'Rice', date: '2025-09-20', status: 'Completed', notes: 'Automated drip irrigation applied.' },
  { id: 4, type: 'Fertilization', crop: 'Soybean', date: '2025-09-21', status: 'Scheduled', notes: 'Nitrogen-rich fertilizer will be applied.' },
];

const ActivityScreen = () => {
  const [activities, setActivities] = useState(dummyActivities);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);

  const getStatusColor = (status) => {
    if (status === 'Completed') return COLORS.completed;
    if (status === 'Pending') return COLORS.pending;
    return COLORS.scheduled;
  };

  const deleteActivity = (id) => {
    Alert.alert(
      'Delete Activity',
      'Are you sure you want to delete this activity?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => setActivities(prev => prev.filter(a => a.id !== id)),
        },
      ]
    );
  };

  const openEditModal = (activity) => {
    setEditingActivity({ ...activity });
    setModalVisible(true);
  };

  const saveActivity = () => {
    setActivities(prev => prev.map(a => a.id === editingActivity.id ? editingActivity : a));
    setModalVisible(false);
  };

  const renderRightActions = (activity) => (
    <View style={{ flexDirection: 'row' }}>
      <TouchableOpacity
        style={[styles.swipeActionButton, { backgroundColor: COLORS.accent }]}
        onPress={() => openEditModal(activity)}
      >
        <Text style={styles.actionText}>Edit</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.swipeActionButton, { backgroundColor: COLORS.pending }]}
        onPress={() => deleteActivity(activity.id)}
      >
        <Text style={styles.actionText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <Text style={styles.pageTitle}>Farming Activities</Text>
        <Text style={styles.pageSubtitle}>Timeline of all your farm operations</Text>

        <View style={styles.timelineContainer}>
          {activities.map((activity, index) => (
            <Swipeable key={activity.id} renderRightActions={() => renderRightActions(activity)}>
              <View style={styles.activityCard}>
                <LinearGradient colors={[COLORS.primary, COLORS.accent + '20']} style={styles.activityHeader}>
                  <Text style={styles.activityType}>{activity.type}</Text>
                  <Text style={[styles.activityStatus, { color: getStatusColor(activity.status) }]}>{activity.status}</Text>
                </LinearGradient>

                <View style={styles.activityBody}>
                  <Text style={styles.activityCrop}>Crop: {activity.crop}</Text>
                  <Text style={styles.activityDate}>Date: {activity.date}</Text>
                  <Text style={styles.activityNotes}>{activity.notes}</Text>
                </View>
              </View>
            </Swipeable>
          ))}
        </View>

        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add New Activity</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Edit Activity</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Activity Type"
              value={editingActivity?.type}
              onChangeText={(text) => setEditingActivity(prev => ({ ...prev, type: text }))}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Crop"
              value={editingActivity?.crop}
              onChangeText={(text) => setEditingActivity(prev => ({ ...prev, crop: text }))}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Date"
              value={editingActivity?.date}
              onChangeText={(text) => setEditingActivity(prev => ({ ...prev, date: text }))}
            />
            <TextInput
              style={[styles.modalInput, { height: 80 }]}
              placeholder="Notes"
              multiline
              value={editingActivity?.notes}
              onChangeText={(text) => setEditingActivity(prev => ({ ...prev, notes: text }))}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.actionButton, { backgroundColor: COLORS.accent }]} onPress={saveActivity}>
                <Text style={styles.actionText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, { backgroundColor: COLORS.pending }]} onPress={() => setModalVisible(false)}>
                <Text style={styles.actionText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingTop: 50 },
  pageTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.darkGreen },
  pageSubtitle: { fontSize: 14, color: COLORS.secondary, marginBottom: 20 },

  timelineContainer: { paddingBottom: 30 },
  activityCard: { flex: 1, backgroundColor: 'white', borderRadius: 20, elevation: 3, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 5, marginBottom: 15 },
  activityHeader: { padding: 15, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: COLORS.primary },
  activityType: { fontSize: 18, fontWeight: 'bold', color: COLORS.darkGreen },
  activityStatus: { fontSize: 14, fontWeight: '600' },
  activityBody: { padding: 15 },
  activityCrop: { fontSize: 14, fontWeight: '600', color: COLORS.secondary, marginBottom: 5 },
  activityDate: { fontSize: 12, color: COLORS.inactive, marginBottom: 10 },
  activityNotes: { fontSize: 14, color: COLORS.darkGreen, lineHeight: 20 },

  addButton: { backgroundColor: COLORS.accent, borderRadius: 15, paddingVertical: 15, alignItems: 'center', marginTop: 10 },
  addButtonText: { color: COLORS.primary, fontSize: 16, fontWeight: 'bold' },

  swipeActionButton: { justifyContent: 'center', alignItems: 'center', width: 80, marginBottom: 15 },
  actionText: { color: COLORS.primary, fontWeight: 'bold' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { backgroundColor: COLORS.primary, borderRadius: 20, padding: 20, width: width - 40 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: COLORS.darkGreen },
  modalInput: { backgroundColor: 'white', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: COLORS.secondary },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  actionButton: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12, marginLeft: 10 },
});

export default ActivityScreen;
