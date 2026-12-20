import './src/web.css';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

const rootTag = document.getElementById('root');

if (!rootTag) {
  throw new Error('Missing root element');
}

AppRegistry.registerComponent(appName, () => App);
AppRegistry.runApplication(appName, {
  initialProps: {},
  rootTag,
});
