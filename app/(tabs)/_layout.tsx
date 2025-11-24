import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function App() {
  const [notes, setNotes] = useState<any[]>([]);
  const [noteText, setNoteText] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sortNewest, setSortNewest] = useState(true);

  useEffect(() => {
    loadNotes();
  }, []);

  async function loadNotes() {
    const saved = await AsyncStorage.getItem("NOTES");
    if (saved) setNotes(JSON.parse(saved));
  }

  async function saveNotes(updated: any[]) {
    setNotes(updated);
    await AsyncStorage.setItem("NOTES", JSON.stringify(updated));
  }

  function addOrEditNote() {
    if (!noteText.trim()) return;

    if (editingId) {
      const updated = notes.map((n) =>
        n.id === editingId ? { ...n, text: noteText, date: new Date() } : n
      );
      saveNotes(updated);
      setEditingId(null);
    } else {
      const newNote = {
        id: Date.now().toString(),
        text: noteText,
        date: new Date(),
      };
      const updated = [newNote, ...notes];
      saveNotes(updated);
    }

    setNoteText("");
  }

  function deleteNote(id: string) {
    const updated = notes.filter((n) => n.id !== id);
    saveNotes(updated);
  }

  function startEditing(note: any) {
    setEditingId(note.id);
    setNoteText(note.text);
  }

  function toggleSort() {
    setSortNewest(!sortNewest);
  }

  const filteredNotes = notes
    .filter((n) => n.text.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sortNewest
        ? new Date(b.date).getTime() - new Date(a.date).getTime()
        : new Date(a.date).getTime() - new Date(b.date).getTime()
    );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notes App</Text>

      <TextInput
        placeholder="Search notes..."
        style={styles.search}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.row}>
        <TextInput
          placeholder="Write a note..."
          style={styles.input}
          value={noteText}
          onChangeText={setNoteText}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addOrEditNote}>
          <Text style={styles.btnText}>{editingId ? "Update" : "Add"}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.sortBtn} onPress={toggleSort}>
        <Text style={styles.sortText}>
          Sort: {sortNewest ? "Newest First" : "Oldest First"}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.noteCard}>
            <Text style={styles.noteText}>{item.text}</Text>

            <View style={styles.noteActions}>
              <TouchableOpacity onPress={() => startEditing(item)}>
                <Text style={styles.edit}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteNote(item.id)}>
                <Text style={styles.delete}>Delete</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.date}>
              {new Date(item.date).toLocaleString()}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8f8f8",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  search: {
    padding: 10,
    backgroundColor: "#ffffff",
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  row: {
    flexDirection: "row",
    marginBottom: 10,
  },
  input: {
    flex: 1,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  addBtn: {
    backgroundColor: "#4CAF50",
    marginLeft: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    justifyContent: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
  sortBtn: {
    alignSelf: "flex-end",
    marginBottom: 10,
  },
  sortText: {
    color: "#007bff",
    fontWeight: "600",
  },
  noteCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  noteText: {
    fontSize: 16,
    marginBottom: 8,
  },
  noteActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 5,
  },
  edit: {
    color: "green",
    marginRight: 15,
    fontWeight: "600",
  },
  delete: {
    color: "red",
    fontWeight: "600",
  },
  date: {
    fontSize: 10,
    color: "#888",
    marginTop: 5,
  },
});
