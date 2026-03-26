import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  TextInput, ScrollView, Share, Alert 
} from 'react-native';
import { Search, BookOpen, ChevronRight, Bookmark, Share2, Sun, Moon, Star, Highlighter, MessageSquare } from 'lucide-react-native';

const BOOKS: { name: string; chapters: number; abbreviation: string }[] = [
  { name: 'Genesis', chapters: 50, abbreviation: 'Gen' },
  { name: 'Exodus', chapters: 40, abbreviation: 'Ex' },
  { name: 'Leviticus', chapters: 27, abbreviation: 'Lev' },
  { name: 'Numbers', chapters: 36, abbreviation: 'Num' },
  { name: 'Deuteronomy', chapters: 34, abbreviation: 'Deut' },
  { name: 'Joshua', chapters: 24, abbreviation: 'Josh' },
  { name: 'Judges', chapters: 21, abbreviation: 'Judg' },
  { name: 'Ruth', chapters: 4, abbreviation: 'Ruth' },
  { name: '1 Samuel', chapters: 31, abbreviation: '1 Sam' },
  { name: '2 Samuel', chapters: 24, abbreviation: '2 Sam' },
  { name: '1 Kings', chapters: 22, abbreviation: '1 Kgs' },
  { name: '2 Kings', chapters: 25, abbreviation: '2 Kgs' },
  { name: '1 Chronicles', chapters: 29, abbreviation: '1 Chr' },
  { name: '2 Chronicles', chapters: 36, abbreviation: '2 Chr' },
  { name: 'Ezra', chapters: 10, abbreviation: 'Ezra' },
  { name: 'Nehemiah', chapters: 13, abbreviation: 'Neh' },
  { name: 'Esther', chapters: 10, abbreviation: 'Est' },
  { name: 'Job', chapters: 42, abbreviation: 'Job' },
  { name: 'Psalms', chapters: 150, abbreviation: 'Ps' },
  { name: 'Proverbs', chapters: 31, abbreviation: 'Prov' },
  { name: 'Ecclesiastes', chapters: 12, abbreviation: 'Eccl' },
  { name: 'Song of Solomon', chapters: 8, abbreviation: 'Song' },
  { name: 'Isaiah', chapters: 66, abbreviation: 'Isa' },
  { name: 'Jeremiah', chapters: 52, abbreviation: 'Jer' },
  { name: 'Lamentations', chapters: 5, abbreviation: 'Lam' },
  { name: 'Ezekiel', chapters: 48, abbreviation: 'Ezek' },
  { name: 'Daniel', chapters: 12, abbreviation: 'Dan' },
  { name: 'Hosea', chapters: 14, abbreviation: 'Hos' },
  { name: 'Joel', chapters: 3, abbreviation: 'Joel' },
  { name: 'Amos', chapters: 9, abbreviation: 'Amos' },
  { name: 'Obadiah', chapters: 1, abbreviation: 'Obad' },
  { name: 'Jonah', chapters: 4, abbreviation: 'Jon' },
  { name: 'Micah', chapters: 7, abbreviation: 'Mic' },
  { name: 'Nahum', chapters: 3, abbreviation: 'Nah' },
  { name: 'Habakkuk', chapters: 3, abbreviation: 'Hab' },
  { name: 'Zephaniah', chapters: 3, abbreviation: 'Zeph' },
  { name: 'Haggai', chapters: 2, abbreviation: 'Hag' },
  { name: 'Zechariah', chapters: 14, abbreviation: 'Zech' },
  { name: 'Malachi', chapters: 4, abbreviation: 'Mal' },
  { name: 'Matthew', chapters: 28, abbreviation: 'Matt' },
  { name: 'Mark', chapters: 16, abbreviation: 'Mark' },
  { name: 'Luke', chapters: 24, abbreviation: 'Luke' },
  { name: 'John', chapters: 21, abbreviation: 'John' },
  { name: 'Acts', chapters: 28, abbreviation: 'Acts' },
  { name: 'Romans', chapters: 16, abbreviation: 'Rom' },
  { name: '1 Corinthians', chapters: 16, abbreviation: '1 Cor' },
  { name: '2 Corinthians', chapters: 13, abbreviation: '2 Cor' },
  { name: 'Galatians', chapters: 6, abbreviation: 'Gal' },
  { name: 'Ephesians', chapters: 6, abbreviation: 'Eph' },
  { name: 'Philippians', chapters: 4, abbreviation: 'Phil' },
  { name: 'Colossians', chapters: 4, abbreviation: 'Col' },
  { name: '1 Thessalonians', chapters: 5, abbreviation: '1 Thess' },
  { name: '2 Thessalonians', chapters: 3, abbreviation: '2 Thess' },
  { name: '1 Timothy', chapters: 6, abbreviation: '1 Tim' },
  { name: '2 Timothy', chapters: 4, abbreviation: '2 Tim' },
  { name: 'Titus', chapters: 3, abbreviation: 'Titus' },
  { name: 'Philemon', chapters: 1, abbreviation: 'Phlm' },
  { name: 'Hebrews', chapters: 13, abbreviation: 'Heb' },
  { name: 'James', chapters: 5, abbreviation: 'James' },
  { name: '1 Peter', chapters: 5, abbreviation: '1 Pet' },
  { name: '2 Peter', chapters: 3, abbreviation: '2 Pet' },
  { name: '1 John', chapters: 5, abbreviation: '1 John' },
  { name: '2 John', chapters: 1, abbreviation: '2 John' },
  { name: '3 John', chapters: 1, abbreviation: '3 John' },
  { name: 'Jude', chapters: 1, abbreviation: 'Jude' },
  { name: 'Revelation', chapters: 22, abbreviation: 'Rev' },
];

const SAMPLE_VERSES: Record<string, string[]> = {
  'John 3:16': ['For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.'],
  'Psalm 23:1': ['The LORD is my shepherd; I shall not be in want.'],
  'Proverbs 3:5': ['Trust in the LORD with all your heart and lean not on your own understanding.'],
  'Romans 8:28': ['And we know that in all things God works for the good of those who love him, who have been called according to his purpose.'],
  'Isaiah 40:31': ['But they who wait for the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.'],
  'Philippians 4:13': ['I can do all things through him who strengthens me.'],
  '2 Timothy 3:16': ['All Scripture is breathed out by God and profitable for teaching, for reproof, for correction, and for training in righteousness.'],
  'Matthew 28:19': ['Go therefore and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.'],
};

const TRANSLATIONS = [
  { id: 'kjv', name: 'King James Version', abbreviation: 'KJV' },
  { id: 'niv', name: 'New International Version', abbreviation: 'NIV' },
  { id: 'nlt', name: 'New Living Translation', abbreviation: 'NLT' },
  { id: 'esv', name: 'English Standard Version', abbreviation: 'ESV' },
];

const READING_PLANS = [
  { id: '1', name: 'One Year Bible', progress: 35, total: 365, daysLeft: 230 },
  { id: '2', name: 'Jesus In The Old Testament', progress: 5, total: 50, daysLeft: 45 },
  { id: '3', name: 'Warrior Poets', progress: 0, total: 30, daysLeft: 30 },
];

type Bookmark = { id: string; book: string; chapter: number; verse: number; note?: string; date: string };
type Highlight = { id: string; book: string; chapter: number; verseStart: number; verseEnd: number; color: string; date: string };

const MOCK_BOOKMARKS: Bookmark[] = [
  { id: '1', book: 'John', chapter: 3, verse: 16, date: '2024-01-15' },
  { id: '2', book: 'Psalm', chapter: 23, verse: 1, date: '2024-01-10' },
];

const MOCK_HIGHLIGHTS: Highlight[] = [
  { id: '1', book: 'Romans', chapter: 8, verseStart: 28, verseEnd: 28, color: '#FFD700', date: '2024-01-12' },
];

export default function BibleScreen() {
  const [view, setView] = useState<'home' | 'books' | 'reader' | 'search' | 'plans' | 'bookmarks'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBook, setSelectedBook] = useState<typeof BOOKS[0] | null>(null);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [selectedTranslation, setSelectedTranslation] = useState(TRANSLATIONS[0]);

  const getDailyVerse = () => {
    const keys = Object.keys(SAMPLE_VERSES);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    return { reference: randomKey, verse: SAMPLE_VERSES[randomKey][0] };
  };

  const dailyVerse = getDailyVerse();

  const handleShareVerse = async (reference: string, text: string) => {
    try {
      await Share.share({
        message: `${reference}\n\n"${text}"\n\n- Victory Tabernacle City Church`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const renderHome = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.dailyVerseCard}>
        <View style={styles.dailyVerseHeader}>
          <Sun size={18} color="#FFD700" />
          <Text style={styles.dailyVerseLabel}>Verse of the Day</Text>
        </View>
        <Text style={styles.dailyVerseRef}>{dailyVerse.reference}</Text>
        <Text style={styles.dailyVerseText}>"{dailyVerse.verse}"</Text>
        <TouchableOpacity 
          style={styles.shareBtn}
          onPress={() => handleShareVerse(dailyVerse.reference, dailyVerse.verse)}
        >
          <Share2 size={14} color="#000" />
          <Text style={styles.shareBtnText}>Share</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionCard} onPress={() => setView('books')}>
          <BookOpen size={24} color="#FFD700" />
          <Text style={styles.actionLabel}>Read Bible</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => setView('search')}>
          <Search size={24} color="#4D96FF" />
          <Text style={styles.actionLabel}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => setView('plans')}>
          <Sun size={24} color="#9B59B6" />
          <Text style={styles.actionLabel}>Plans</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => setView('bookmarks')}>
          <Bookmark size={24} color="#27AE60" />
          <Text style={styles.actionLabel}>Notes</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reading Plans</Text>
        {READING_PLANS.map((plan) => (
          <View key={plan.id} style={styles.planCard}>
            <View style={styles.planInfo}>
              <Text style={styles.planName}>{plan.name}</Text>
              <Text style={styles.planProgress}>{plan.progress}/{plan.total} days</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${(plan.progress / plan.total) * 100}%` }]} />
            </View>
            <Text style={styles.planDaysLeft}>{plan.daysLeft} days remaining</Text>
          </View>
        ))}
        <TouchableOpacity style={styles.exploreBtn}>
          <Text style={styles.exploreBtnText}>Explore Plans</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recently Read</Text>
        <View style={styles.recentCard}>
          <Text style={styles.recentBook}>John 3</Text>
          <Text style={styles.recentDesc}>The famous verse about God's love</Text>
        </View>
      </View>
    </ScrollView>
  );

  const renderBooks = () => (
    <FlatList
      data={BOOKS}
      keyExtractor={(item) => item.name}
      renderItem={({ item, index }) => (
        <TouchableOpacity 
          style={styles.bookItem}
          onPress={() => {
            setSelectedBook(item);
            setSelectedChapter(1);
            setView('reader');
          }}
        >
          <View style={styles.bookNumber}>
            <Text style={styles.bookNumberText}>{index + 1}</Text>
          </View>
          <View style={styles.bookInfo}>
            <Text style={styles.bookName}>{item.name}</Text>
            <Text style={styles.bookChapters}>{item.chapters} chapters</Text>
          </View>
          <ChevronRight size={20} color="#CCC" />
        </TouchableOpacity>
      )}
      showsVerticalScrollIndicator={false}
    />
  );

  const renderReader = () => {
    if (!selectedBook) return null;

    const verses = Array.from({ length: Math.min(selectedBook.chapters * 3, 30) }, (_, i) => i + 1);

    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.readerHeader}>
          <TouchableOpacity onPress={() => setView('books')}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.translationSelector}>
            <Text style={styles.translationText}>{selectedTranslation.abbreviation}</Text>
          </View>
        </View>

        <Text style={styles.readerBookTitle}>{selectedBook.name} {selectedChapter}</Text>
        
        <View style={styles.chapterNav}>
          {Array.from({ length: Math.min(selectedBook.chapters, 10) }, (_, i) => i + 1).map((ch) => (
            <TouchableOpacity
              key={ch}
              style={[styles.chapterBtn, selectedChapter === ch && styles.chapterBtnActive]}
              onPress={() => setSelectedChapter(ch)}
            >
              <Text style={[styles.chapterBtnText, selectedChapter === ch && styles.chapterBtnTextActive]}>{ch}</Text>
            </TouchableOpacity>
          ))}
          {selectedBook.chapters > 10 && (
            <TouchableOpacity style={styles.moreChapters}>
              <Text style={styles.moreChaptersText}>+{selectedBook.chapters - 10}</Text>
            </TouchableOpacity>
          )}
        </View>

        {verses.map((verse) => (
          <View key={verse} style={styles.verseItem}>
            <Text style={styles.verseNumber}>{verse}</Text>
            <View style={styles.verseContent}>
              <Text style={styles.verseText}>
                {SAMPLE_VERSES[`${selectedBook.name} ${verse}:1`]?.[0] || 
                 `This is verse ${verse} of ${selectedBook.name} chapter ${selectedChapter}. The word of God is living and active.`}
              </Text>
              <View style={styles.verseActions}>
                <TouchableOpacity onPress={() => Alert.alert('Bookmark', 'Verse bookmarked!')}>
                  <Bookmark size={16} color="#999" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleShareVerse(`${selectedBook.name} ${selectedChapter}:${verse}`, 'Verse text here')}>
                  <Share2 size={16} color="#999" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Alert.alert('Note', 'Add note to verse')}>
                  <MessageSquare size={16} color="#999" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Alert.alert('Highlight', 'Choose highlight color')}>
                  <Highlighter size={16} color="#999" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    );
  };

  const renderSearch = () => {
    const results = Object.entries(SAMPLE_VERSES).filter(([ref, verses]) => 
      ref.toLowerCase().includes(searchQuery.toLowerCase()) || 
      verses[0].toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={18} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search verses..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>
        
        {searchQuery ? (
          <FlatList
            data={results}
            keyExtractor={(item) => item[0]}
            renderItem={({ item: [ref, verses] }) => (
              <TouchableOpacity style={styles.searchResult}>
                <Text style={styles.searchResultRef}>{ref}</Text>
                <Text style={styles.searchResultText} numberOfLines={2}>{verses[0]}</Text>
              </TouchableOpacity>
            )}
          />
        ) : (
          <View style={styles.searchTips}>
            <Text style={styles.searchTipTitle}>Popular Searches</Text>
            <View style={styles.searchTags}>
              {['Salvation', 'Love', 'Faith', 'Peace', 'Strength', 'Hope', 'Wisdom'].map((tag) => (
                <TouchableOpacity key={tag} style={styles.searchTag}>
                  <Text style={styles.searchTagText}>{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderPlans = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>All Reading Plans</Text>
      
      {READING_PLANS.map((plan) => (
        <TouchableOpacity key={plan.id} style={styles.fullPlanCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planCardTitle}>{plan.name}</Text>
            {plan.progress > 0 && <Text style={styles.planCardProgress}>{Math.round((plan.progress / plan.total) * 100)}%</Text>}
          </View>
          <Text style={styles.planCardDesc}>{plan.total} days • {plan.daysLeft} remaining</Text>
          <TouchableOpacity style={styles.startPlanBtn}>
            <Text style={styles.startPlanText}>Continue</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.createPlanBtn}>
        <Text style={styles.createPlanText}>+ Create Custom Plan</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderBookmarks = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.bookmarkTabs}>
        <TouchableOpacity style={[styles.bookmarkTab, styles.bookmarkTabActive]}>
          <Text style={styles.bookmarkTabText}>Bookmarks</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bookmarkTab}>
          <Text style={styles.bookmarkTabText}>Highlights</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bookmarkTab}>
          <Text style={styles.bookmarkTabText}>Notes</Text>
        </TouchableOpacity>
      </View>

      {MOCK_BOOKMARKS.map((bookmark) => (
        <View key={bookmark.id} style={styles.bookmarkItem}>
          <View style={styles.bookmarkHeader}>
            <Text style={styles.bookmarkRef}>{bookmark.book} {bookmark.chapter}:{bookmark.verse}</Text>
            <TouchableOpacity>
              <Share2 size={16} color="#999" />
            </TouchableOpacity>
          </View>
          <Text style={styles.bookmarkDate}>{bookmark.date}</Text>
        </View>
      ))}

      {MOCK_HIGHLIGHTS.map((highlight) => (
        <View key={highlight.id} style={[styles.highlightItem, { borderLeftColor: highlight.color }]}>
          <Text style={styles.highlightRef}>{highlight.book} {highlight.chapter}:{highlight.verseStart}-{highlight.verseEnd}</Text>
          <View style={styles.highlightColors}>
            {['#FFD700', '#4D96FF', '#27AE60', '#E74C3C'].map((color) => (
              <TouchableOpacity key={color} style={[styles.colorDot, { backgroundColor: color }]} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Bible</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => setView('search')}>
            <Search size={20} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Moon size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.translationBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {TRANSLATIONS.map((trans) => (
            <TouchableOpacity 
              key={trans.id}
              style={[styles.transBtn, selectedTranslation.id === trans.id && styles.transBtnActive]}
              onPress={() => setSelectedTranslation(trans)}
            >
              <Text style={[styles.transBtnText, selectedTranslation.id === trans.id && styles.transBtnTextActive]}>
                {trans.abbreviation}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.content}>
        {view === 'home' && renderHome()}
        {view === 'books' && renderBooks()}
        {view === 'reader' && renderReader()}
        {view === 'search' && renderSearch()}
        {view === 'plans' && renderPlans()}
        {view === 'bookmarks' && renderBookmarks()}
      </View>

      {view !== 'reader' && (
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navBtn} onPress={() => setView('home')}>
            <BookOpen size={20} color={view === 'home' ? '#FFD700' : '#999'} />
            <Text style={[styles.navBtnText, view === 'home' && styles.navBtnTextActive]}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={() => setView('books')}>
            <Search size={20} color={view === 'books' ? '#FFD700' : '#999'} />
            <Text style={[styles.navBtnText, view === 'books' && styles.navBtnTextActive]}>Books</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={() => setView('plans')}>
            <Sun size={20} color={view === 'plans' ? '#FFD700' : '#999'} />
            <Text style={[styles.navBtnText, view === 'plans' && styles.navBtnTextActive]}>Plans</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={() => setView('bookmarks')}>
            <Bookmark size={20} color={view === 'bookmarks' ? '#FFD700' : '#999'} />
            <Text style={[styles.navBtnText, view === 'bookmarks' && styles.navBtnTextActive]}>Notes</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { padding: 20, backgroundColor: '#1B1B1B', paddingTop: 60, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pageTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  headerActions: { flexDirection: 'row', gap: 12 },
  headerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  translationBar: { backgroundColor: '#FFF', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  transBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
  transBtnActive: { backgroundColor: '#FFD700' },
  transBtnText: { fontSize: 12, fontWeight: '600', color: '#666' },
  transBtnTextActive: { color: '#000' },
  content: { flex: 1, padding: 16 },
  dailyVerseCard: { backgroundColor: '#1B1B1B', borderRadius: 16, padding: 20, marginBottom: 16 },
  dailyVerseHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  dailyVerseLabel: { fontSize: 12, color: '#FFD700', fontWeight: '600' },
  dailyVerseRef: { fontSize: 18, fontWeight: 'bold', color: '#FFF', marginBottom: 8 },
  dailyVerseText: { fontSize: 16, color: 'rgba(255,255,255,0.8)', fontStyle: 'italic', lineHeight: 24 },
  shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, alignSelf: 'flex-start', backgroundColor: '#FFD700', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  shareBtnText: { fontSize: 12, fontWeight: '600', color: '#000' },
  quickActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  actionCard: { width: '23%', backgroundColor: '#FFF', padding: 16, borderRadius: 12, alignItems: 'center' },
  actionLabel: { fontSize: 11, fontWeight: '600', color: '#333', marginTop: 8, textAlign: 'center' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  planCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 12 },
  planInfo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  planName: { fontSize: 14, fontWeight: '600', color: '#333' },
  planProgress: { fontSize: 12, color: '#666' },
  progressBar: { height: 6, backgroundColor: '#F3F4F6', borderRadius: 3, marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: '#FFD700', borderRadius: 3 },
  planDaysLeft: { fontSize: 12, color: '#999' },
  exploreBtn: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#FFD700', borderStyle: 'dashed' },
  exploreBtnText: { fontSize: 14, fontWeight: '600', color: '#FFD700' },
  recentCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 12 },
  recentBook: { fontSize: 16, fontWeight: '600', color: '#333' },
  recentDesc: { fontSize: 12, color: '#666', marginTop: 4 },
  bookItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 8 },
  bookNumber: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  bookNumberText: { fontSize: 12, fontWeight: '600', color: '#666' },
  bookInfo: { flex: 1 },
  bookName: { fontSize: 14, fontWeight: '600', color: '#333' },
  bookChapters: { fontSize: 12, color: '#666' },
  readerHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  backText: { fontSize: 16, color: '#FFD700' },
  translationSelector: { backgroundColor: '#FFD700', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  translationText: { fontSize: 12, fontWeight: 'bold', color: '#000' },
  readerBookTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  chapterNav: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chapterBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  chapterBtnActive: { backgroundColor: '#FFD700' },
  chapterBtnText: { fontSize: 14, color: '#666' },
  chapterBtnTextActive: { fontWeight: 'bold', color: '#000' },
  moreChapters: { justifyContent: 'center', paddingHorizontal: 8 },
  moreChaptersText: { fontSize: 14, color: '#999' },
  verseItem: { flexDirection: 'row', backgroundColor: '#FFF', padding: 12, borderRadius: 8, marginBottom: 8 },
  verseNumber: { fontSize: 12, fontWeight: 'bold', color: '#FFD700', width: 30 },
  verseContent: { flex: 1 },
  verseText: { fontSize: 14, color: '#333', lineHeight: 22 },
  verseActions: { flexDirection: 'row', gap: 16, marginTop: 8 },
  searchContainer: { flex: 1 },
  searchInputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, gap: 12, marginBottom: 16 },
  searchInput: { flex: 1, fontSize: 16 },
  searchResult: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 8 },
  searchResultRef: { fontSize: 14, fontWeight: '600', color: '#FFD700', marginBottom: 4 },
  searchResultText: { fontSize: 14, color: '#666' },
  searchTips: { alignItems: 'center', paddingTop: 40 },
  searchTipTitle: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 16 },
  searchTags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  searchTag: { backgroundColor: '#FFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  searchTagText: { fontSize: 14, color: '#666' },
  fullPlanCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 16, marginBottom: 12 },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planCardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  planCardProgress: { fontSize: 14, fontWeight: '600', color: '#FFD700' },
  planCardDesc: { fontSize: 14, color: '#666', marginTop: 4 },
  startPlanBtn: { backgroundColor: '#FFD700', paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  startPlanText: { fontSize: 14, fontWeight: 'bold', color: '#000' },
  createPlanBtn: { backgroundColor: '#FFF', padding: 20, borderRadius: 16, alignItems: 'center', borderWidth: 2, borderStyle: 'dashed', borderColor: '#DDD' },
  createPlanText: { fontSize: 14, fontWeight: '600', color: '#999' },
  bookmarkTabs: { flexDirection: 'row', marginBottom: 16 },
  bookmarkTab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  bookmarkTabActive: { borderBottomWidth: 2, borderBottomColor: '#FFD700' },
  bookmarkTabText: { fontSize: 14, color: '#666' },
  bookmarkItem: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 8 },
  bookmarkHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  bookmarkRef: { fontSize: 16, fontWeight: '600', color: '#333' },
  bookmarkDate: { fontSize: 12, color: '#999', marginTop: 4 },
  highlightItem: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 8, borderLeftWidth: 4 },
  highlightRef: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  highlightColors: { flexDirection: 'row', gap: 8 },
  colorDot: { width: 24, height: 24, borderRadius: 12 },
  bottomNav: { flexDirection: 'row', backgroundColor: '#FFF', paddingVertical: 12, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  navBtn: { flex: 1, alignItems: 'center' },
  navBtnText: { fontSize: 10, color: '#999', marginTop: 4 },
  navBtnTextActive: { color: '#FFD700' },
});