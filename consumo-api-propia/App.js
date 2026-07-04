import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

// Para celular físico use la IP de su PC. Ejemplo: http://192.168.100.133:8001/api
// Para Android Emulator use: http://10.0.2.2:8001/api
// Para web/navegador en la misma PC: http://localhost:8001/api
const BASE_URL = 'http://192.168.100.133:8001/api';

export default function App() {
  const [productos, setProductos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargarProductos = async () => {
    try {
      setCargando(true);
      const respuesta = await fetch(`${BASE_URL}/productos`);

      if (!respuesta.ok) {
        throw new Error('No se pudo obtener la lista de productos');
      }

      const datos = await respuesta.json();
      setProductos(datos);
    } catch (error) {
      Alert.alert('Error de conexión', error.message);
    } finally {
      setCargando(false);
    }
  };

  const guardarProducto = async () => {
    if (!nombre || !precio || !stock) {
      Alert.alert('Validación', 'Complete nombre, precio y stock.');
      return;
    }

    try {
      setCargando(true);
      const respuesta = await fetch(`${BASE_URL}/productos`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre,
          precio: Number(precio),
          stock: Number(stock),
          categoria: categoria || null,
          descripcion: descripcion || null,
        }),
      });

      if (!respuesta.ok) {
        throw new Error('No se pudo registrar el producto');
      }

      setNombre('');
      setPrecio('');
      setStock('');
      setCategoria('');
      setDescripcion('');
      await cargarProductos();
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Consumo de API propia</Text>

      <View style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="Nombre del producto"
          value={nombre}
          onChangeText={setNombre}
        />
        <TextInput
          style={styles.input}
          placeholder="Precio"
          keyboardType="decimal-pad"
          value={precio}
          onChangeText={setPrecio}
        />
        <TextInput
          style={styles.input}
          placeholder="Stock"
          keyboardType="number-pad"
          value={stock}
          onChangeText={setStock}
        />
        <TextInput
          style={styles.input}
          placeholder="Categoría (opcional)"
          value={categoria}
          onChangeText={setCategoria}
        />
        <TextInput
          style={styles.input}
          placeholder="Descripción (opcional)"
          value={descripcion}
          onChangeText={setDescripcion}
        />
        <Button title="Guardar producto" onPress={guardarProducto} />
        <View style={styles.separador} />
        <Button title="Actualizar lista" onPress={cargarProductos} />
      </View>

      {cargando ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={productos}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text>Precio: ${item.precio}</Text>
              <Text>Stock: {item.stock}</Text>
              {item.categoria ? <Text>Categoría: {item.categoria}</Text> : null}
              {item.descripcion ? <Text>{item.descripcion}</Text> : null}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f4f6f8',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  separador: {
    height: 10,
  },
  item: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
  nombre: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
