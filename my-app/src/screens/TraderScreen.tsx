
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AgriTradeContext } from '../services/AgriTrade';
import { registerUser, fetchCrops, checkUserRegistration, expressInterest } from '../utils/ApiFeatures';
import { formatEther } from 'ethers';
import theme from '../theme/theme';


// Types
interface UserData {
    isRegistered: boolean;
    isFarmer: boolean;
    name: string;
    phone: string;
}

interface FormData {
    name: string;
    phone: string;
    isFarmer: boolean; // Add isFarmer field to FormData
}

interface Crop {
    id: number;
    name: string;
    location: string;
    quantity: number;
    expectedPrice: number;
    comments: string;
}

const TraderScreen: React.FC = () => {
    const navigation = useNavigation();
    const { account, contract, isLoading } = useContext(AgriTradeContext);

    const [crops, setCrops] = useState<Crop[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [localError, setLocalError] = useState<string>('');
    const [userData, setUserData] = useState<UserData>({
        isRegistered: false,
        isFarmer: false,
        name: '',
        phone: ''
    });

    const [formData, setFormData] = useState<FormData>({
        name: '',
        phone: '',
        isFarmer: false // Assuming traders are not farmers
    });

    const getAccountAddress = (): string | null => {
        if (!account) return null;
        if (typeof account === 'string') return account;

        // If 'account' is an object, TypeScript should infer it as having 'address' property
        if (typeof account === 'object' && 'address' in account) {
            return account['address'] as string;
        }

        return null;
    };


    const accountAddress = getAccountAddress();

    // In the useEffect hook and other parts where contract is used:
    useEffect(() => {
        const checkRegistration = async () => {
            if (contract && accountAddress) {
                try {
                    setLoading(true);
                    const user = await checkUserRegistration(contract, accountAddress);

                    if (user.isRegistered) {
                        if (user.isFarmer) {
                            throw new Error('This address is registered as a farmer');
                        }

                        setUserData({
                            isRegistered: true,
                            isFarmer: false,
                            name: user.name || 'Trader',
                            phone: user.phone || ''
                        });

                        const cropsData = await fetchCrops(contract, false);
                        setCrops(cropsData);
                    }
                } catch (err: any) {
                    setLocalError(err.message || 'Error checking registration');
                    console.error(err);
                } finally {
                    setLoading(false);
                }
            }
        };

        checkRegistration();
    }, [contract, accountAddress]);

    // Ensure contract is not null in handleRegister and other function calls
    const handleRegister = async () => {
        if (!contract || !accountAddress) {
            setLocalError('Wallet not connected');
            return;
        }

        try {
            setLoading(true);
            setLocalError('');
            await registerUser(contract, formData.name, false, formData.phone);

            const user = await checkUserRegistration(contract, accountAddress);
            setUserData({
                isRegistered: true,
                isFarmer: false,
                name: user.name || formData.name,
                phone: user.phone || formData.phone
            });

            const cropsData = await fetchCrops(contract, false);
            setCrops(cropsData);

            Alert.alert('Success', 'Registration successful!');
        } catch (err: any) {
            setLocalError(err.reason || err.message || 'Registration failed');
            console.error('Registration error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleExpressInterest = async (cropId: number) => {
        if (!contract) {
            setLocalError('Smart contract not initialized.');
            return;
        }

        if (!userData.phone) {
            setLocalError('Phone number not available');
            return;
        }

        try {
            setLoading(true);
            setLocalError('');
            await expressInterest(contract, cropId.toString(), userData.phone);
            Alert.alert('Success', 'Interest expressed successfully!');
        } catch (err: any) {
            setLocalError(err.reason || err.message || 'Failed to express interest');
            console.error('Interest error:', err);
        } finally {
            setLoading(false);
        }
    };


    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Loading...</Text>
            </View>
        );
    }

    if (localError.includes('registered as a farmer')) {
        return (
            <View style={styles.container}>
                <LinearGradient
                    colors={[theme.colors.primary, theme.colors.primaryLight]}
                    style={styles.headerGradient}
                />
                <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={60} color={theme.colors.error} />
                    <Text style={styles.errorTitle}>Access Denied</Text>
                    <Text style={styles.errorMessage}>{localError}</Text>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.navigate('Home' as never)}
                    >
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[theme.colors.primary, theme.colors.primaryLight]}
                style={styles.headerGradient}
            />
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>Trader Dashboard</Text>
                    {accountAddress && (
                        <View style={styles.accountBadge}>
                            <Ionicons name="wallet-outline" size={16} color={theme.colors.card} />
                            <Text style={styles.accountText} numberOfLines={1} ellipsizeMode="middle">
                                {accountAddress}
                            </Text>
                        </View>
                    )}
                </View>

                {!userData.isRegistered ? (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Ionicons name="person-add-outline" size={24} color={theme.colors.primary} />
                            <Text style={styles.cardTitle}>Register as Trader</Text>
                        </View>

                        <View style={styles.formContainer}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Your Name</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.name}
                                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                                    placeholder="Enter your full name"
                                    placeholderTextColor={theme.colors.textLight}
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Phone Number</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.phone}
                                    onChangeText={(text) => setFormData({ ...formData, phone: text })}
                                    placeholder="Enter your phone number"
                                    placeholderTextColor={theme.colors.textLight}
                                    keyboardType="phone-pad"
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.button, loading && styles.buttonDisabled]}
                                onPress={handleRegister}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <ActivityIndicator size="small" color={theme.colors.card} />
                                        <Text style={styles.buttonText}>Registering...</Text>
                                    </>
                                ) : (
                                    <>
                                        <Ionicons name="checkmark-circle-outline" size={20} color={theme.colors.card} />
                                        <Text style={styles.buttonText}>Register</Text>
                                    </>
                                )}
                            </TouchableOpacity>

                            {localError ? (
                                <View style={styles.errorBox}>
                                    <Ionicons name="alert-circle" size={20} color={theme.colors.error} />
                                    <Text style={styles.errorText}>{localError}</Text>
                                </View>
                            ) : null}
                        </View>
                    </View>
                ) : (
                    <>
                        <View style={styles.card}>
                            <View style={styles.welcomeSection}>
                                <View style={styles.welcomeHeader}>
                                    <Ionicons name="person-circle-outline" size={40} color={theme.colors.primary} />
                                    <View style={styles.welcomeTextContainer}>
                                        <Text style={styles.welcomeText}>Welcome,</Text>
                                        <Text style={styles.userName}>{userData.name || 'Trader'}</Text>
                                    </View>
                                </View>
                                {userData.phone && (
                                    <View style={styles.phoneContainer}>
                                        <Ionicons name="call-outline" size={16} color={theme.colors.textSecondary} />
                                        <Text style={styles.phoneText}>{userData.phone}</Text>
                                    </View>
                                )}
                            </View>
                        </View>

                        <View style={styles.sectionHeader}>
                            <Ionicons name="leaf-outline" size={24} color={theme.colors.primary} />
                            <Text style={styles.sectionTitle}>Available Crops</Text>
                        </View>

                        {loading ? (
                            <View style={styles.loadingCropsContainer}>
                                <ActivityIndicator size="large" color={theme.colors.primary} />
                                <Text style={styles.loadingCropsText}>Loading crops...</Text>
                            </View>
                        ) : crops.length > 0 ? (
                            <View style={styles.cropsContainer}>
                                {crops.map((crop, index) => (
                                    <View key={index} style={styles.cropCard}>
                                        <View style={styles.cropHeader}>
                                            <Text style={styles.cropName}>{crop.name}</Text>
                                        </View>

                                        <View style={styles.cropDetails}>
                                            <View style={styles.cropDetailRow}>
                                                <Ionicons name="location-outline" size={16} color={theme.colors.textSecondary} />
                                                <Text style={styles.cropDetailText}>{crop.location}</Text>
                                            </View>

                                            <View style={styles.cropDetailRow}>
                                                <Ionicons name="basket-outline" size={16} color={theme.colors.textSecondary} />
                                                <Text style={styles.cropDetailText}>{crop.quantity.toLocaleString()} KG</Text>
                                            </View>

                                            <View style={styles.cropDetailRow}>
                                                <Ionicons name="cash-outline" size={16} color={theme.colors.textSecondary} />
                                                <Text style={styles.cropDetailText}>₹{crop.expectedPrice.toLocaleString()}</Text>
                                            </View>

                                            {crop.comments ? (
                                                <View style={styles.commentsContainer}>
                                                    <Text style={styles.commentsLabel}>Comments:</Text>
                                                    <Text style={styles.commentsText}>{crop.comments}</Text>
                                                </View>
                                            ) : null}
                                        </View>

                                        <TouchableOpacity
                                            style={[styles.interestButton, loading && styles.buttonDisabled]}
                                            onPress={() => handleExpressInterest(crop.id)}
                                            disabled={loading}
                                        >
                                            <Ionicons name="hand-right-outline" size={18} color={theme.colors.card} />
                                            <Text style={styles.interestButtonText}>Express Interest</Text>
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <View style={styles.emptyCropsContainer}>
                                <Ionicons name="leaf" size={60} color={theme.colors.textLight} />
                                <Text style={styles.emptyCropsText}>No crops available at the moment</Text>
                            </View>
                        )}
                    </>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    headerGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 180,
        zIndex: -1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 24,
    },
    header: {
        padding: 16,
        marginBottom: 16,
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.card,
        marginBottom: 8,
        textAlign: 'center',
    },
    accountBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginTop: 8,
    },
    accountText: {
        color: theme.colors.card,
        marginLeft: 6,
        fontSize: 14,
        maxWidth: 200,
    },
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: 12,
        marginHorizontal: 16,
        marginBottom: 16,
        padding: 16,
        ...theme.shadows.md,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.colors.text,
        marginLeft: 8,
    },
    formContainer: {
        marginTop: 8,
    },
    inputContainer: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: theme.colors.textSecondary,
        marginBottom: 6,
    },
    input: {
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        color: theme.colors.text,
    },
    button: {
        backgroundColor: theme.colors.primary,
        borderRadius: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: theme.colors.card,
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    errorBox: {
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 8,
        padding: 12,
        marginTop: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    errorText: {
        color: theme.colors.error,
        fontSize: 14,
        marginLeft: 8,
        flex: 1,
    },
    welcomeSection: {
        padding: 8,
    },
    welcomeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    welcomeTextContainer: {
        marginLeft: 12,
    },
    welcomeText: {
        fontSize: 16,
        color: theme.colors.textSecondary,
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    phoneContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
    },
    phoneText: {
        color: theme.colors.textSecondary,
        marginLeft: 6,
        fontSize: 14,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginTop: 8,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.colors.text,
        marginLeft: 8,
    },
    cropsContainer: {
        paddingHorizontal: 16,
    },
    cropCard: {
        backgroundColor: theme.colors.card,
        borderRadius: 12,
        marginBottom: 16,
        overflow: 'hidden',
        ...theme.shadows.md,
    },
    cropHeader: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    cropName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.card,
    },
    cropDetails: {
        padding: 16,
    },
    cropDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    cropDetailText: {
        fontSize: 15,
        color: theme.colors.text,
        marginLeft: 8,
    },
    commentsContainer: {
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
    },
    commentsLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: theme.colors.textSecondary,
        marginBottom: 4,
    },
    commentsText: {
        fontSize: 14,
        color: theme.colors.text,
        lineHeight: 20,
    },
    interestButton: {
        backgroundColor: theme.colors.secondary,
        paddingVertical: 12,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    interestButtonText: {
        color: theme.colors.card,
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: theme.colors.text,
    },
    loadingCropsContainer: {
        padding: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingCropsText: {
        marginTop: 12,
        fontSize: 16,
        color: theme.colors.textSecondary,
    },
    emptyCropsContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyCropsText: {
        marginTop: 16,
        fontSize: 16,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginTop: 16,
        marginBottom: 8,
    },
    errorMessage: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginBottom: 24,
    },
    backButton: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    backButtonText: {
        color: theme.colors.card,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default TraderScreen;