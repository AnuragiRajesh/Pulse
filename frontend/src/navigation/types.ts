import { NavigatorScreenParams } from '@react-navigation/native';
import { Post } from '../types';

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type TabsParamList = {
  Feed: undefined;
  Create: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabsParamList> | undefined;
  PostDetail: { postId: string; initialPost?: Post };
};
