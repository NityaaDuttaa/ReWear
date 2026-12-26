
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  ScrollView,
  Alert,
  Image,
  BackHandler
} from 'react-native';
import { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';

const initialProducts = [
  {
    id: 1,
    name: 'Casual White T-Shirt',
    price: 299,
    condition: 'Like New',
    size: 'M',
    seller: 'Aarav',
    emoji: '👕',
    category: 'Women',
    description: 'Comfortable cotton T-shirt, barely used.'
  },
  {
    id: 2,
    name: 'Blue Denim Jeans',
    price: 499,
    condition: 'Good',
    size: 'L',
    seller: 'Priya',
    emoji: '👖',
    category: 'Men',
    description: 'Classic denim jeans in great condition.'
  },
  {
    id: 3,
    name: 'Classic Handbag',
    price: 399,
    condition: 'Like New',
    size: 'Free Size',
    seller: 'Riya',
    emoji: '👜',
    category: 'Accessories',
    description: 'Stylish everyday handbag.'
  },
  {
    id: 4,
    name: 'Summer Dress',
    price: 599,
    condition: 'Very Good',
    size: 'S',
    seller: 'Ananya',
    emoji: '👗',
    category: 'Women',
    description: 'Beautiful summer dress, gently used.'
  },
  {
    id: 5,
    name: 'Casual Sneakers',
    price: 799,
    condition: 'Good',
    size: '8',
    seller: 'Kabir',
    emoji: '👟',
    category: 'Men',
    description: 'Comfortable everyday sneakers.'
  }
];

export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [products, setProducts] = useState(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [itemImage, setItemImage] = useState(null);

  const [newItem, setNewItem] = useState({
    name: '',
    category: '',
    size: '',
    price: '',
    description: ''
  });

  const [orders, setOrders] = useState([]);

  // Android back button navigation
  useEffect(() => {
    const backAction = () => {
      if (screen === 'welcome') {
        return false;
      }

      if (
        screen === 'login' ||
        screen === 'signup'
      ) {
        setScreen('welcome');
        return true;
      }

      if (screen === 'home') {
        setScreen('welcome');
        return true;
      }

      setScreen('home');
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [screen]);

  const openProduct = (product) => {
    setSelectedProduct(product);
    setScreen('product');
  };

  const toggleWishlist = (id) => {
    setWishlist(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  };

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Permission required',
        'Please allow gallery access to upload photos.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 4],
      quality: 0.8
    });

    if (!result.canceled) {
      setItemImage(result.assets[0].uri);
    }
  };

  const buyProduct = () => {
    if (!selectedProduct) return;

    const newOrder = {
      id: Date.now(),
      product: selectedProduct,
      status: 'Order Confirmed'
    };

    setOrders(previous => [...previous, newOrder]);

    Alert.alert(
      'Order placed!',
      'Your demo order has been confirmed.'
    );

    setScreen('orders');
  };

  const listItem = () => {
    if (
      !newItem.name.trim() ||
      !newItem.price.trim() ||
      !newItem.category.trim()
    ) {
      Alert.alert(
        'Missing details',
        'Please enter item name, category and price.'
      );
      return;
    }

    const price = Number(newItem.price);

    if (!Number.isFinite(price) || price <= 0) {
      Alert.alert('Invalid price', 'Enter a valid price.');
      return;
    }

    const item = {
      id: Date.now(),
      name: newItem.name.trim(),
      price,
      condition: 'Good',
      size: newItem.size || 'Not specified',
      seller: name || 'You',
      emoji: '👕',
      category: newItem.category.trim(),
      description: newItem.description || 'Pre-loved fashion item.',
      image: itemImage
    };

    setProducts(previous => [item, ...previous]);

    setNewItem({
      name: '',
      category: '',
      size: '',
      price: '',
      description: ''
    });

    setItemImage(null);

    Alert.alert(
      'Item listed!',
      'Your product has been added to ReWear.'
    );

    setScreen('home');
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory =
      category === 'All' || product.category.toLowerCase() === category.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const header = (title) => (
    <View style={styles.header}>
      <Pressable
        onPress={() => setScreen('home')}
        style={styles.headerBack}
      >
        <Text style={styles.headerBackText}>‹ Home</Text>
      </Pressable>

      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );

  const nav = () => (
    <View style={styles.nav}>
      {[
        ['Home', 'home'],
        ['Wishlist', 'wishlist'],
        ['Sell', 'sell'],
        ['Orders', 'orders'],
        ['Profile', 'profile']
      ].map(([label, target]) => (
        <Pressable
          key={target}
          style={styles.navItem}
          onPress={() => setScreen(target)}
        >
          <Text style={[
            styles.navText,
            screen === target && styles.navActive
          ]}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );

  const showProducts = (items) => (
    <View style={styles.productGrid}>
      {items.map(product => (
        <View key={product.id} style={styles.productCard}>
          <Pressable onPress={() => openProduct(product)}>
            {product.image ? (
              <Image
                source={{ uri: product.image }}
                style={styles.productImage}
              />
            ) : (
              <View style={styles.productPlaceholder}>
                <Text style={styles.productEmoji}>
                  {product.emoji}
                </Text>
              </View>
            )}

            <Text style={styles.productName}>
              {product.name}
            </Text>

            <Text style={styles.productPrice}>
              ₹{product.price}
            </Text>

            <Text style={styles.productCondition}>
              {product.condition} • Size {product.size}
            </Text>

            <Text style={styles.viewDetails}>
              View Details →
            </Text>
          </Pressable>

          <Pressable
            onPress={() => toggleWishlist(product.id)}
            style={styles.heartButton}
          >
            <Text style={styles.heartText}>
              {wishlist.includes(product.id) ? '❤️' : '♡'}
            </Text>
          </Pressable>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {screen === 'welcome' && (
        <View style={styles.centerScreen}>
          <Text style={styles.logo}>REWEAR</Text>
          <Text style={styles.tagline}>
            Fashion deserves a second life.
          </Text>
          <Text style={styles.welcomeEmoji}>♻️</Text>

          <Text style={styles.welcomeDescription}>
            Buy, sell and exchange pre-loved fashion.
            Make sustainable choices, one outfit at a time.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => setScreen('login')}
          >
            <Text style={styles.buttonText}>Get Started</Text>
          </Pressable>

          <Pressable onPress={() => setScreen('home')}>
            <Text style={styles.linkText}>Explore as Guest</Text>
          </Pressable>
        </View>
      )}

      {screen === 'login' && (
        <View style={styles.centerScreen}>
          <Text style={styles.logo}>REWEAR</Text>
          <Text style={styles.heading}>Welcome Back!</Text>

          <TextInput
            style={styles.input}
            placeholder="Email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
          />

          <Pressable
            style={styles.primaryButton}
            onPress={() => {
              setName(email.split('@')[0] || 'User');
              setScreen('home');
            }}
          >
            <Text style={styles.buttonText}>Login</Text>
          </Pressable>

          <Pressable onPress={() => setScreen('signup')}>
            <Text style={styles.linkText}>
              New here? Create an account
            </Text>
          </Pressable>
        </View>
      )}

      {screen === 'signup' && (
        <View style={styles.centerScreen}>
          <Text style={styles.logo}>REWEAR</Text>
          <Text style={styles.heading}>Create Account</Text>

          <TextInput
            style={styles.input}
            placeholder="Full name"
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={styles.input}
            placeholder="Email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
          />

          <Pressable
            style={styles.primaryButton}
            onPress={() => setScreen('home')}
          >
            <Text style={styles.buttonText}>Sign Up</Text>
          </Pressable>

          <Pressable onPress={() => setScreen('login')}>
            <Text style={styles.linkText}>
              Already have an account? Login
            </Text>
          </Pressable>
        </View>
      )}

      {screen === 'home' && (
        <>
          {header('Discover Fashion')}

          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.homeGreeting}>
              Hello, {name || 'Fashion Lover'}!
            </Text>

            <Text style={styles.subheading}>
              Find something pre-loved.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Search clothes, shoes, bags..."
              value={search}
              onChangeText={setSearch}
            />

            <Text style={styles.sectionTitle}>Categories</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {['All', 'Women', 'Men', 'Accessories'].map(item => (
                <Pressable
                  key={item}
                  style={[
                    styles.categoryButton,
                    category === item && styles.activeCategory
                  ]}
                  onPress={() => setCategory(item)}
                >
                  <Text style={[
                    styles.categoryText,
                    category === item && styles.activeCategoryText
                  ]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.sectionTitle}>Explore Products</Text>

            {showProducts(filteredProducts)}

            {filteredProducts.length === 0 && (
              <Text style={styles.emptyText}>No products found.</Text>
            )}
          </ScrollView>

          {nav()}
        </>
      )}

      {screen === 'product' && selectedProduct && (
        <>
          {header('Product Details')}

          <ScrollView contentContainerStyle={styles.content}>
            {selectedProduct.image ? (
              <Image
                source={{ uri: selectedProduct.image }}
                style={styles.detailImage}
              />
            ) : (
              <View style={styles.detailPlaceholder}>
                <Text style={styles.detailEmoji}>
                  {selectedProduct.emoji}
                </Text>
              </View>
            )}

            <Text style={styles.detailName}>
              {selectedProduct.name}
            </Text>

            <Text style={styles.detailPrice}>
              ₹{selectedProduct.price}
            </Text>

            <Text style={styles.detailText}>
              Condition: {selectedProduct.condition}
            </Text>

            <Text style={styles.detailText}>
              Size: {selectedProduct.size}
            </Text>

            <Text style={styles.detailText}>
              Seller: {selectedProduct.seller}
            </Text>

            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              {selectedProduct.description}
            </Text>

            <Pressable
              style={styles.primaryButton}
              onPress={buyProduct}
            >
              <Text style={styles.buttonText}>Buy Now</Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => toggleWishlist(selectedProduct.id)}
            >
              <Text style={styles.secondaryButtonText}>
                {wishlist.includes(selectedProduct.id)
                  ? '❤️ Remove from Wishlist'
                  : '♡ Add to Wishlist'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => setScreen('chat')}
            >
              <Text style={styles.secondaryButtonText}>
                Chat with Seller
              </Text>
            </Pressable>
          </ScrollView>
        </>
      )}

      {screen === 'wishlist' && (
        <>
          {header('My Wishlist')}

          <ScrollView contentContainerStyle={styles.content}>
            {showProducts(
              products.filter(product => wishlist.includes(product.id))
            )}

            {wishlist.length === 0 && (
              <Text style={styles.emptyText}>
                Your wishlist is empty.
              </Text>
            )}
          </ScrollView>

          {nav()}
        </>
      )}

      {screen === 'sell' && (
        <>
          {header('Sell an Item')}

          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.heading}>
              List Your Pre-Loved Item
            </Text>

            <Pressable
              style={styles.imagePicker}
              onPress={pickImage}
            >
              <Text style={styles.imagePickerText}>
                📷 Choose Photo from Gallery
              </Text>
            </Pressable>

            {itemImage && (
              <>
                <Image
                  source={{ uri: itemImage }}
                  style={styles.uploadedImage}
                />

                <Pressable onPress={() => setItemImage(null)}>
                  <Text style={styles.removeImage}>Remove Photo</Text>
                </Pressable>
              </>
            )}

            <TextInput
              style={styles.input}
              placeholder="Item name"
              value={newItem.name}
              onChangeText={value =>
                setNewItem({ ...newItem, name: value })
              }
            />

            <TextInput
              style={styles.input}
              placeholder="Category (Men/Women/Accessories)"
              value={newItem.category}
              onChangeText={value =>
                setNewItem({ ...newItem, category: value })
              }
            />

            <TextInput
              style={styles.input}
              placeholder="Size"
              value={newItem.size}
              onChangeText={value =>
                setNewItem({ ...newItem, size: value })
              }
            />

            <TextInput
              style={styles.input}
              placeholder="Price in ₹"
              keyboardType="numeric"
              value={newItem.price}
              onChangeText={value =>
                setNewItem({ ...newItem, price: value })
              }
            />

            <TextInput
              style={[styles.input, styles.descriptionInput]}
              placeholder="Describe your item"
              multiline
              value={newItem.description}
              onChangeText={value =>
                setNewItem({ ...newItem, description: value })
              }
            />

            <Pressable
              style={styles.primaryButton}
              onPress={listItem}
            >
              <Text style={styles.buttonText}>List Item</Text>
            </Pressable>
          </ScrollView>

          {nav()}
        </>
      )}

      {screen === 'chat' && (
        <>
          {header('Chat & Negotiation')}

          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.sectionTitle}>
              Conversation with Seller
            </Text>

            <View style={styles.chatBubble}>
              <Text style={styles.chatText}>
                Hi! Is this item still available?
              </Text>
            </View>

            <View style={styles.myChatBubble}>
              <Text style={styles.myChatText}>
                Yes, it is available!
              </Text>
            </View>

            <View style={styles.chatBubble}>
              <Text style={styles.chatText}>
                Can you offer a better price?
              </Text>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Type your message..."
              value={message}
              onChangeText={setMessage}
            />

            <Pressable
              style={styles.primaryButton}
              onPress={() => {
                if (message.trim()) {
                  Alert.alert('Message sent', message);
                  setMessage('');
                }
              }}
            >
              <Text style={styles.buttonText}>Send Message</Text>
            </Pressable>
          </ScrollView>
        </>
      )}

      {screen === 'orders' && (
        <>
          {header('Order Tracking')}

          <ScrollView contentContainerStyle={styles.content}>
            {orders.length === 0 ? (
              <Text style={styles.emptyText}>
                You haven't placed any orders yet.
              </Text>
            ) : (
              orders.map(order => (
                <View key={order.id} style={styles.orderCard}>
                  <Text style={styles.productName}>
                    {order.product.name}
                  </Text>

                  <Text style={styles.productPrice}>
                    ₹{order.product.price}
                  </Text>

                  <Text style={styles.orderStatus}>
                    ✓ {order.status}
                  </Text>

                  <Text style={styles.productCondition}>
                    Your order is being processed.
                  </Text>
                </View>
              ))
            )}
          </ScrollView>

          {nav()}
        </>
      )}

      {screen === 'profile' && (
        <>
          {header('My Profile')}

          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.profileEmoji}>👤</Text>

            <Text style={styles.detailName}>
              {name || 'Guest User'}
            </Text>

            <Text style={styles.description}>
              {email || 'Welcome to ReWear'}
            </Text>

            <View style={styles.profileCard}>
              <Text style={styles.profileOption}>
                My Listings: {products.filter(p => p.seller === (name || 'You')).length}
              </Text>

              <Text style={styles.profileOption}>
                Wishlist Items: {wishlist.length}
              </Text>

              <Text style={styles.profileOption}>
                My Orders: {orders.length}
              </Text>
            </View>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => setScreen('login')}
            >
              <Text style={styles.secondaryButtonText}>
                Log Out
              </Text>
            </Pressable>
          </ScrollView>

          {nav()}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F0E6'
  },
  centerScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25
  },
  logo: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#315C45',
    letterSpacing: 4
  },
  tagline: {
    fontSize: 16,
    color: '#777568',
    marginTop: 10
  },
  welcomeEmoji: {
    fontSize: 75,
    marginVertical: 30
  },
  welcomeDescription: {
    textAlign: 'center',
    color: '#666',
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 30
  },
  heading: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#315C45',
    marginBottom: 20
  },
  header: {
    backgroundColor: '#315C45',
    paddingTop: 48,
    paddingBottom: 18,
    paddingHorizontal: 20
  },
  headerBack: {
    marginBottom: 8
  },
  headerBackText: {
    color: '#E2E9DE',
    fontSize: 15,
    fontWeight: 'bold'
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold'
  },
  content: {
    padding: 18,
    paddingBottom: 35
  },
  homeGreeting: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#315C45'
  },
  subheading: {
    color: '#777568',
    marginTop: 5,
    marginBottom: 15
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E4E0D5',
    color: '#333'
  },
  primaryButton: {
    backgroundColor: '#315C45',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 18,
    width: '100%'
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#315C45',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12
  },
  secondaryButtonText: {
    color: '#315C45',
    fontWeight: 'bold'
  },
  linkText: {
    color: '#315C45',
    fontWeight: 'bold',
    marginTop: 18
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#315C45',
    marginTop: 22,
    marginBottom: 12
  },
  categoryButton: {
    backgroundColor: '#E2E9DE',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    marginRight: 10
  },
  activeCategory: {
    backgroundColor: '#315C45'
  },
  categoryText: {
    color: '#315C45',
    fontWeight: '600'
  },
  activeCategoryText: {
    color: '#fff'
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  productCard: {
    backgroundColor: '#fff',
    width: '48%',
    borderRadius: 14,
    padding: 10,
    marginBottom: 15,
    position: 'relative'
  },
  productPlaceholder: {
    backgroundColor: '#E9EDE4',
    height: 125,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  productEmoji: {
    fontSize: 55
  },
  productImage: {
    width: '100%',
    height: 125,
    borderRadius: 10
  },
  productName: {
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
    fontSize: 14
  },
  productPrice: {
    color: '#315C45',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 5
  },
  productCondition: {
    color: '#777568',
    fontSize: 11,
    marginTop: 5
  },
  viewDetails: {
    color: '#315C45',
    fontWeight: 'bold',
    marginTop: 10,
    fontSize: 12
  },
  heartButton: {
    position: 'absolute',
    right: 15,
    top: 12,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 4
  },
  heartText: {
    fontSize: 19
  },
  detailImage: {
    width: '100%',
    height: 270,
    borderRadius: 15
  },
  detailPlaceholder: {
    height: 250,
    backgroundColor: '#E2E9DE',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center'
  },
  detailEmoji: {
    fontSize: 100
  },
  detailName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#315C45',
    marginTop: 20
  },
  detailPrice: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#315C45',
    marginVertical: 10
  },
  detailText: {
    color: '#555',
    fontSize: 15,
    marginTop: 8
  },
  description: {
    color: '#666',
    fontSize: 15,
    lineHeight: 23
  },
  imagePicker: {
    backgroundColor: '#E2E9DE',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10
  },
  imagePickerText: {
    color: '#315C45',
    fontWeight: 'bold'
  },
  uploadedImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginTop: 15
  },
  removeImage: {
    color: '#A33',
    textAlign: 'center',
    marginTop: 10
  },
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top'
  },
  emptyText: {
    textAlign: 'center',
    color: '#777568',
    marginTop: 40,
    fontSize: 16
  },
  chatBubble: {
    backgroundColor: '#E2E9DE',
    padding: 14,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginVertical: 8,
    maxWidth: '85%'
  },
  myChatBubble: {
    backgroundColor: '#315C45',
    padding: 14,
    borderRadius: 12,
    alignSelf: 'flex-end',
    marginVertical: 8,
    maxWidth: '85%'
  },
  chatText: {
    color: '#333'
  },
  myChatText: {
    color: '#fff'
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    marginBottom: 15
  },
  orderStatus: {
    color: '#315C45',
    fontWeight: 'bold',
    marginTop: 12
  },
  profileEmoji: {
    fontSize: 65,
    textAlign: 'center',
    marginTop: 20
  },
  profileCard: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 14,
    marginTop: 25
  },
  profileOption: {
    fontSize: 16,
    color: '#315C45',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  nav: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 13,
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  navItem: {
    alignItems: 'center'
  },
  navText: {
    color: '#777568',
    fontSize: 11,
    fontWeight: 'bold'
  },
  navActive: {
    color: '#315C45'
  }
});
