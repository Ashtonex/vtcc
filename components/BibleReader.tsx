import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { Book, Search, ChevronLeft, ChevronRight, Bookmark } from 'lucide-react-native';

const BOOKS = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel'];

export default function BibleReader() {
  const [selectedBook, setSelectedBook] = useState('Genesis');
  const [chapter, setChapter] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.selector}>
          <Book size={20} color="#FFD700" />
          <Text style={styles.bookName}>{selectedBook} {chapter}</Text>
        </View>
        <View style={styles.controls}>
          <TouchableOpacity style={styles.iconButton}>
            <Search size={20} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Bookmark size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navButton}>
          <ChevronLeft size={24} color="#666" />
        </TouchableOpacity>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bookScroll}>
          {BOOKS.map((book) => (
            <TouchableOpacity 
              key={book} 
              style={[styles.bookChip, selectedBook === book && styles.selectedChip]}
              onPress={() => setSelectedBook(book)}
            >
              <Text style={[styles.bookChipText, selectedBook === book && styles.selectedChipText]}>
                {book}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity style={styles.navButton}>
          <ChevronRight size={24} color="#666" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.reader} contentContainerStyle={styles.readerContent}>
        <Text style={styles.verse}>
          <Text style={styles.verseNumber}>1</Text> In the beginning God created the heaven and the earth.
        </Text>
        <Text style={styles.verse}>
          <Text style={styles.verseNumber}>2</Text> And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.
        </Text>
        <Text style={styles.verse}>
          <Text style={styles.verseNumber}>3</Text> And God said, Let there be light: and there was light.
        </Text>
        <Text style={styles.verse}>
          <Text style={styles.verseNumber}>4</Text> And God saw the light, that it was good: and God divided the light from the darkness.
        </Text>
        <Text style={styles.verse}>
          <Text style={styles.verseNumber}>5</Text> And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1B1B1B',
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bookName: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  controls: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    padding: 4,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  navButton: {
    paddingHorizontal: 8,
  },
  bookScroll: {
    flex: 1,
  },
  bookChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  selectedChip: {
    backgroundColor: '#FFD70015',
  },
  bookChipText: {
    color: '#666',
    fontWeight: '500',
  },
  selectedChipText: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  reader: {
    flex: 1,
  },
  readerContent: {
    padding: 20,
  },
  verse: {
    fontSize: 18,
    lineHeight: 28,
    color: '#333',
    marginBottom: 16,
  },
  verseNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#999',
    marginRight: 8,
  },
});
