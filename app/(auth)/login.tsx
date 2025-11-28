//
// Login obrazovka – přihlášení přes /auth/login.
// TODO nápady:
// - validace e-mailu/hesla, zobrazení konkrétních chyb z backendu
// - přidat odkaz na registraci (použít authApi.register + vlastní screen)
// - "zapomněl jsem heslo" apod.

import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { colors, radius, spacing, typography } from '../../constants/theme';
import { useAuthContext } from '../../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuthContext();
  const router = useRouter();

  const [email, setEmail] = useState('test@example.com'); // TODO: pro dev default, klidně smaž
  const [password, setPassword] = useState('password');   // TODO: pro dev default, klidně smaž
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);

    try {
      await login(email.trim(), password);
      // AuthGate se postará o redirect do (tabs)
    } catch (e: any) {
      console.error(e);
      setError('Přihlášení se nezdařilo. Zkontroluj e-mail a heslo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Přihlášení</Text>
        <Text style={styles.subtitle}>
          Přihlas se k domácí appce. Pro test můžeš použít:
          {'\n'}test@example.com / password
        </Text>

        <View style={styles.field}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="email@example.com"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Heslo</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {error && <Text style={styles.error}>{error}</Text>}

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={styles.buttonText}>Přihlásit se</Text>
          )}
        </TouchableOpacity>

        {/* TODO: až uděláme registraci, přidat sem odkaz:
        <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.link}>Nemáš účet? Zaregistruj se.</Text>
        </TouchableOpacity>
        */}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.text,
    ...typography.title,
  },
  subtitle: {
    color: colors.textMuted,
    ...typography.body,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  field: {
    marginBottom: spacing.md,
  },
  label: {
    color: colors.text,
    ...typography.small,
    marginBottom: 4,
  },
  input: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    ...typography.body,
  },
  button: {
    marginTop: spacing.md,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  buttonText: {
    color: colors.text,
    ...typography.body,
    fontWeight: '600',
  },
  error: {
    color: '#fca5a5',
    ...typography.small,
    marginTop: spacing.xs,
  },
  link: {
    color: colors.accent,
    ...typography.small,
    marginTop: spacing.md,
    textAlign: 'center',
  },
});