import { Redirect } from 'expo-router';
import SindicoInicio from './sindico/inicio';
export default function HomeScreen() {
  return <Redirect href="/sindico/inicio" />;
  
}

