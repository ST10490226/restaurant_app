import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ImageBackground,
  Image,
  ScrollView,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Stack Navigator
const Stack = createNativeStackNavigator();

// ---------- HOME SCREEN ----------
const HomeScreen = ({ navigation }: { navigation: any }) => {
  const [menuItems, setMenuItems] = useState([
    { id: '1', name: 'Chicken Salad', description: 'Fresh greens with grilled chicken', price: 80, course: 'Starters', img: require('./assets/grilled_chicken_salad.jpg') },
    { id: '2', name: 'Caesar Salad', description: 'Crisp romaine with Caesar dressing', price: 70, course: 'Starters', img: require('./assets/caesar_salad.jpg') },
    { id: '3', name: 'Beef Steak', description: 'Juicy and tender', price: 150, course: 'Mains', img: require('./assets/beef_steak.jpg') },
    { id: '4', name: 'Grilled Salmon', description: 'Served with lemon butter sauce', price: 140, course: 'Mains', img: require('./assets/grilled_salmon.jpg') },
    { id: '5', name: 'Apple Pie', description: 'Homemade with fresh apples', price: 50, course: 'Desserts', img: require('./assets/apple_pie.jpg') },
    { id: '6', name: 'Chocolate Cake', description: 'Rich and creamy', price: 60, course: 'Desserts', img: require('./assets/chocolate_strawberry_cake.jpg') },
  ]);

  // Calculate average price per course
  const averages = menuItems.reduce((acc: any[], item: any) => {
    const existing = acc.find((a) => a.course === item.course);
    if (existing) {
      existing.total += item.price;
      existing.count += 1;
    } else {
      acc.push({ course: item.course, total: item.price, count: 1 });
    }
    return acc;
  }, []).map((a) => ({ course: a.course, avg: (a.total / a.count).toFixed(2) }));

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ImageBackground source={require('./assets/restaurant_bg.jpg')} resizeMode="cover" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <Image source={require('./assets/chef_logo.jpg')} style={styles.logo} />
            <Text style={styles.headerTitle}>Restaurant Menu App</Text>
          </View>

          <Text style={styles.title}>Menu Items ({menuItems.length})</Text>
          <Text style={styles.subtitle}>Average Price per Course:</Text>

          {averages.map((a) => (
            <Text key={a.course} style={styles.averageText}>
              {a.course}: R{a.avg}
            </Text>
          ))}

          <FlatList
            data={menuItems}
            keyExtractor={(item) => item.id}
            scrollEnabled={false} // prevent FlatList from conflicting with ScrollView
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Image source={item.img} style={styles.menuImage} />
                <Text style={styles.itemTitle}>{item.name}</Text>
                <Text style={styles.itemText}>{item.description}</Text>
                <Text style={styles.itemText}>R{item.price}</Text>
                <Text style={styles.itemText}>Course: {item.course}</Text>
              </View>
            )}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('ManageMenu', { setMenuItems, menuItems })}
          >
            <Text style={styles.buttonText}>Add / Remove Menu Item</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Filter', { menuItems })}
          >
            <Text style={styles.buttonText}>Filter by Course</Text>
          </TouchableOpacity>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
};

// ---------- MANAGE MENU SCREEN ----------
const ManageMenuScreen = ({ navigation, route }: { navigation: any; route: any }) => {
  const { menuItems, setMenuItems } = route.params;
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [course, setCourse] = useState('');

  const addItem = () => {
    if (!name || !description || !price || !course) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    const newItem = {
      id: (menuItems.length + 1).toString(),
      name,
      description,
      price: parseFloat(price),
      course,
    };

    setMenuItems([...menuItems, newItem]);
    setName('');
    setDescription('');
    setPrice('');
    setCourse('');
  };

  const removeItem = (id: string) => {
    const updatedList = menuItems.filter((item: any) => item.id !== id);
    setMenuItems(updatedList);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Text style={styles.title}>Manage Menu</Text>

        <TextInput placeholder="Name" style={styles.input} value={name} onChangeText={setName} />
        <TextInput placeholder="Description" style={styles.input} value={description} onChangeText={setDescription} />
        <TextInput placeholder="Price (R)" style={styles.input} keyboardType="numeric" value={price} onChangeText={setPrice} />
        <TextInput placeholder="Course (Starters, Mains, Desserts)" style={styles.input} value={course} onChangeText={setCourse} />

        <TouchableOpacity style={styles.button} onPress={addItem}>
          <Text style={styles.buttonText}>Add Item</Text>
        </TouchableOpacity>

        <Text style={styles.subtitle}>Current Menu Items:</Text>
        {menuItems.map((item: any) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.itemTitle}>{item.name}</Text>
            <TouchableOpacity style={styles.removeButton} onPress={() => removeItem(item.id)}>
              <Text style={styles.buttonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.navigate('Home', { menuItems })}>
          <Text style={styles.buttonText}>Back to Home</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// ---------- FILTER SCREEN ----------
const FilterScreen = ({ navigation, route }: { navigation: any; route: any }) => {
  const { menuItems } = route.params;
  const [filter, setFilter] = useState('');

  const filteredItems = filter
    ? menuItems.filter((item: any) =>
        item.course.toLowerCase().includes(filter.toLowerCase())
      )
    : menuItems;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>Filter by Course</Text>

        <TextInput
          placeholder="Enter course name (e.g. Mains)"
          style={styles.input}
          value={filter}
          onChangeText={setFilter}
        />

        {filteredItems.length === 0 ? (
          <Text style={styles.noResultText}>No items found for this course.</Text>
        ) : (
          filteredItems.map((item: any) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.itemTitle}>{item.name}</Text>
              <Text style={styles.itemText}>Course: {item.course}</Text>
            </View>
          ))
        )}

        <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// ---------- APP ----------
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="ManageMenu" component={ManageMenuScreen} />
        <Stack.Screen name="Filter" component={FilterScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ---------- STYLES ----------
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#ffffffff' },
  scrollContainer: { padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  logo: { width: 60, height: 60, borderRadius: 30, marginRight: 10 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#ffffffff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 12, color: '#ffffffff' },
  subtitle: { fontSize: 24, fontWeight: '600', marginBottom: 8, color: '#8e8e8eff' },
  averageText: { fontSize: 20, color: '#ffffffff', marginBottom: 4 },
  card: { backgroundColor: '#376077ff', padding: 12, borderRadius: 8, marginBottom: 12 },
  itemTitle: { fontSize: 18, fontWeight: '600', color: '#000' },
  itemText: { fontSize: 14, color: '#fbfbfbff', marginTop: 4 },
  noResultText: { fontSize: 16, color: 'red', textAlign: 'center', marginTop: 20 },
  input: { borderWidth: 1, borderColor: '#000', borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 16, color: '#000' },
  button: { backgroundColor: '#000', padding: 12, borderRadius: 10, marginBottom: 10 },
  removeButton: { backgroundColor: '#4e838aff', padding: 12, borderRadius: 10, marginTop: 8 },
  cancelButton: { backgroundColor: '#5454b1ff', padding: 12, borderRadius: 10, marginBottom: 10 },
  buttonText: { color: '#FFF', fontSize: 18, textAlign: 'center', fontWeight: '600' },
  menuImage: { width: 100, height: 100, borderRadius: 10, marginBottom: 8, alignSelf: 'center' },
});
