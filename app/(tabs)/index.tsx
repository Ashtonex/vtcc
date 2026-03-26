import { StyleSheet, ScrollView, View } from 'react-native';
import Navbar from '@/components/Navbar';
import ChurchHero from '@/components/ChurchHero';
import BirthdayBanner from '@/components/BirthdayBanner';
import QuickActions from '@/components/QuickActions';
import DailyDevotional from '@/components/DailyDevotional';
import ServiceTimes from '@/components/ServiceTimes';
import SermonLibrary from '@/components/SermonLibrary';
import Announcements from '@/components/Announcements';
import GroupGrid from '@/components/GroupGrid';
import SocialLinks from '@/components/SocialLinks';
import StaffSection from '@/components/StaffSection';

export default function TabOneScreen() {
  return (
    <View style={styles.container}>
      <Navbar />
      <ScrollView showsVerticalScrollIndicator={false}>
        <ChurchHero />
        <BirthdayBanner />
        <QuickActions />
        <DailyDevotional />
        <ServiceTimes />
        <SermonLibrary />
        <Announcements />
        <GroupGrid />
        <StaffSection />
        <SocialLinks />
        <View style={styles.footerSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  footerSpacer: {
    height: 100,
  }
});
