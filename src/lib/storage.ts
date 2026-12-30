import AsyncStorage from '@react-native-async-storage/async-storage';

/** Everything the app remembers between runs that is not the session itself. */
export const prefStorage = {
  get: (key: string) => AsyncStorage.getItem(key),
  set: (key: string, value: string) => AsyncStorage.setItem(key, value),
  remove: (key: string) => AsyncStorage.removeItem(key),
};
