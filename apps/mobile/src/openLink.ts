import { Alert, Linking } from 'react-native';

export function openLink(url: string) {
  Linking.openURL(url).catch(() => {
    Alert.alert('Could not open link', `No app on this device could open:\n${url}`);
  });
}
