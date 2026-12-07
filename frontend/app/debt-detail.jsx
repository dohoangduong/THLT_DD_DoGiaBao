import React, { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import { useApp } from "../context/AppContext";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện và Ngôn ngữ từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ toàn ứng dụng
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans
// 2. Cách code hoạt động: Tải các bộ font Regular, Medium, SemiBold, Bold từ thư viện Expo Google Fonts
// 1. Đây là code để định cấu hình các font family linh hoạt cho từng nền tảng
// 2. Cách code hoạt động: Trên Web ưu tiên 'Plus Jakarta Sans', trên Mobile dùng tên font đã đăng ký
const FONT_REGULAR = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_400Regular'
});
const FONT_MEDIUM = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_500Medium'
});
const FONT_SEMIBOLD = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_600SemiBold'
});
const FONT_BOLD = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_700Bold'
});
export default function DebtDetailScreen() {
  const {
    isDarkMode,
    colors,
    t,
    mockDb
  } = useApp();

  // Đây là code để đồng bộ thông tin công nợ hợp đồng thực tế từ MySQL
  // Cách code hoạt động: Lấy hợp đồng có công nợ hoặc hợp đồng mới nhất từ mockDb.contracts và quy đổi số tiền sang chuỗi hiển thị
  const formatVnd = val => Math.max(0, Math.round(Number(val) || 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const contractsList = Array.isArray(mockDb?.contracts) ? mockDb.contracts : [];
  const targetContract = contractsList.find(c => Number(c.remainingDebt || 0) > 0) || contractsList[0] || {};
  const pkgNameText = String(targetContract.packageName || 'GÓI 1 THÁNG').toUpperCase();
  const contractCodeText = targetContract.code || 'WTKM-05102026-5092';
  const branchText = targetContract.branch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12';
  const totalAmountNum = Number(targetContract.totalAmount ?? targetContract.price ?? 320000);
  const debtNum = Number(targetContract.remainingDebt ?? 0);
  const paidNum = Math.max(0, Number(targetContract.paidAmount ?? (totalAmountNum - debtNum)));

  // 1. Đây là code để nạp phông chữ Plus Jakarta Sans
  // 2. Cách code hoạt động: useFonts tải bất đồng bộ các tệp font
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code để quản lý trạng thái Thu gọn / Mở rộng của Thẻ tóm tắt hợp đồng
  // 2. Cách code hoạt động: boolean isExpanded điều khiển hiển thị 2 cột Tổng thanh toán và Đã thanh toán; mặc định là thu gọn (false) khi vừa vào màn hình
  const [isExpanded, setIsExpanded] = useState(false);
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: isDarkMode ? '#0B1120' : '#F8FAFC'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={isDarkMode ? '#0B1120' : '#FFFFFF'} /><ScreenTransitionWrapper type="sub"><View style={[styles.headerBar, {
      backgroundColor: isDarkMode ? '#0B1120' : '#FFFFFF',
      borderBottomColor: isDarkMode ? '#1E293B' : '#E2E8F0'
    }]}><TouchableOpacity style={styles.backButton} onPress={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.push('/renewal-history');
        }
      }} activeOpacity={0.7}><Ionicons name="chevron-back" size={24} color={isDarkMode ? '#F8FAFC' : '#0F172A'} /></TouchableOpacity><Text style={[styles.headerTitle, {
        color: isDarkMode ? '#F8FAFC' : '#0F172A'
      }]}>{t('debtDetailsTitle')}</Text><View style={styles.headerRightSpacer} /></View><ScrollView style={[styles.scrollView, {
      backgroundColor: isDarkMode ? '#0B1120' : '#F1F5F9'
    }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><TouchableOpacity style={[styles.summaryCard, {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        borderColor: isDarkMode ? '#334155' : '#E2E8F0'
      }]} onPress={() => setIsExpanded(!isExpanded)} activeOpacity={0.85}><View style={styles.summaryTopRow}><View style={styles.summaryInfoCol}><Text style={[styles.summaryPackageName, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{pkgNameText}</Text><Text style={styles.summaryContractCode}>{contractCodeText}</Text><View style={styles.summaryAddressRow}><Ionicons name="location-outline" size={15} color="#0088FF" style={{
                marginRight: 4
              }} /><Text style={[styles.summaryAddressText, {
                color: isDarkMode ? '#94A3B8' : '#64748B'
              }]}>{branchText}</Text></View></View><View style={styles.chevronBox}><Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={isDarkMode ? '#CBD5E1' : '#1E293B'} /></View></View>{isExpanded && <View style={styles.expandableArea}><View style={[styles.dividerLine, {
            backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
          }]} /><View style={styles.summaryAmountRow}><View style={styles.summaryAmountCol}><Text style={[styles.amountLabel, {
                color: isDarkMode ? '#94A3B8' : '#64748B'
              }]}>{t('totalPaymentLabel')}</Text><Text style={[styles.amountValue, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{formatVnd(totalAmountNum)}</Text></View><View style={styles.summaryAmountCol}><Text style={[styles.amountLabel, {
                color: isDarkMode ? '#94A3B8' : '#64748B'
              }]}>{t('paidAmountLabel')}</Text><Text style={[styles.amountValue, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{formatVnd(paidNum)}</Text></View></View></View>}</TouchableOpacity><View style={[styles.paymentHistoryCard, {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        borderColor: isDarkMode ? '#334155' : '#E2E8F0'
      }]}><View style={styles.paymentCardHeader}><View style={[styles.receiptIconBox, {
            backgroundColor: isDarkMode ? '#0F2942' : '#EFF6FF'
          }]}><Ionicons name="receipt-outline" size={24} color="#0088FF" /></View><View style={styles.paymentHeaderCol}><Text style={[styles.paymentRoundTitle, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('paymentHistoryRound1')}</Text><Text style={[styles.paymentDateTimeText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{targetContract.startDate ? `${targetContract.startDate} 18:00` : t('paymentDateTimeVal')}</Text></View></View><View style={[styles.dividerLine, {
          backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
        }]} /><View style={styles.paymentBodyRow}><View style={styles.paymentBodyCol}><Text style={[styles.paymentBodyLabel, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{t('paidAmountLabel')}</Text><Text style={[styles.paymentBodyValue, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{formatVnd(paidNum)}</Text></View><View style={styles.paymentBodyCol}><Text style={[styles.paymentBodyLabel, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{t('remainingDebtLabel')}</Text><Text style={[styles.paymentBodyValue, {
              color: debtNum > 0 ? '#EF4444' : '#16A34A'
            }]}>{formatVnd(debtNum)}</Text></View></View><View style={[styles.dividerLine, {
          backgroundColor: isDarkMode ? '#334155' : '#F1F5F9',
          marginBottom: 0
        }]} /><View style={[styles.paymentFooterArea, {
          backgroundColor: isDarkMode ? '#062E1A' : '#F0FDF4'
        }]}><Text style={[styles.paymentFooterLabel, {
            color: isDarkMode ? '#94A3B8' : '#64748B'
          }]}>{t('paymentMethodType')}</Text><Text style={[styles.paymentFooterValue, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A'
          }]}>{targetContract.paymentMethod || t('paymentMethodCash')}</Text></View></View><View style={{
        height: 40
      }} /></ScrollView></ScreenTransitionWrapper></SafeAreaView>;
}

// ==========================================
// ĐỊNH NGHĨA BẢNG KIỂU DÁNG (STYLESHEET)
// ==========================================
const styles = StyleSheet.create({
  // 1. Style cho SafeAreaView bao phủ toàn bộ màn hình
  safeArea: {
    flex: 1,
    paddingTop: 0
  },
  // 1. Style cho thanh Header trên cùng
  // 2. Cách code hoạt động: paddingTop: 58 giúp đẩy toàn bộ nút quay lại và tiêu đề nằm trọn vẹn dưới Dynamic Island
  headerBar: {
    paddingTop: 58,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1
  },
  // 1. Style cho nút quay lại (<)
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  // 1. Style cho chữ tiêu đề Header
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center'
  },
  // 1. Style cho khoảng trống bên phải Header để tiêu đề căn giữa hoàn hảo
  headerRightSpacer: {
    width: 40
  },
  // 1. Style cho ScrollView nội dung cuộn
  scrollView: {
    flex: 1
  },
  // 1. Style cho nội dung cuộn bên trong ScrollView
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14
  },
  // 1. Style cho thẻ tóm tắt hợp đồng ở đầu trang
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3
  },
  // 1. Style cho hàng tiêu đề của thẻ tóm tắt
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  // 1. Style cho cột thông tin bên trái
  summaryInfoCol: {
    flex: 1
  },
  // 1. Style cho tên gói tập
  summaryPackageName: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho mã hợp đồng màu xanh dương
  summaryContractCode: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0088FF',
    fontFamily: FONT_BOLD,
    marginTop: 2
  },
  // 1. Style cho dòng địa chỉ chi nhánh kèm icon
  summaryAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  // 1. Style cho chữ địa chỉ chi nhánh
  summaryAddressText: {
    fontSize: 13,
    fontFamily: FONT_REGULAR
  },
  // 1. Style cho ô chứa nút mũi tên chevron
  chevronBox: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Style cho vùng hiển thị mở rộng khi bấm vào thẻ
  expandableArea: {
    marginTop: 10
  },
  // 1. Style cho đường kẻ ngang phân cách mảnh
  dividerLine: {
    height: 1,
    marginVertical: 12
  },
  // 1. Style cho hàng hiển thị 2 cột tiền thanh toán
  summaryAmountRow: {
    flexDirection: 'row'
  },
  // 1. Style cho từng cột số tiền trong thẻ tóm tắt
  summaryAmountCol: {
    flex: 1
  },
  // 1. Style cho nhãn tiền
  amountLabel: {
    fontSize: 13,
    fontFamily: FONT_MEDIUM
  },
  // 1. Style cho số tiền in đậm
  amountValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginTop: 2
  },
  // 1. Style cho thẻ lịch sử lần thanh toán
  paymentHistoryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3
  },
  // 1. Style cho phần đầu thẻ lịch sử thanh toán
  paymentCardHeader: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Style cho hộp vuông chứa icon hóa đơn
  receiptIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  // 1. Style cho cột chữ cạnh icon hóa đơn
  paymentHeaderCol: {
    justifyContent: 'center'
  },
  // 1. Style cho tiêu đề lần thanh toán
  paymentRoundTitle: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho ngày giờ thanh toán
  paymentDateTimeText: {
    fontSize: 13,
    fontFamily: FONT_REGULAR,
    marginTop: 2
  },
  // 1. Style cho hàng thân thẻ hiển thị 2 cột Đã thanh toán & Còn lại
  paymentBodyRow: {
    flexDirection: 'row'
  },
  // 1. Style cho từng cột trong thân thẻ thanh toán
  paymentBodyCol: {
    flex: 1
  },
  // 1. Style cho nhãn trường thân thẻ
  paymentBodyLabel: {
    fontSize: 13,
    fontFamily: FONT_MEDIUM
  },
  // 1. Style cho giá trị số tiền thân thẻ
  paymentBodyValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginTop: 2
  },
  // 1. Style cho phần chân thẻ với hiệu ứng nền xanh lá thật nhẹ trải rộng sát mép đáy
  // 2. Cách code hoạt động: marginHorizontal: -16, marginBottom: -16, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 giúp dải màu xanh lá nhẹ (#F0FDF4) phủ tràn cạnh đáy thẻ; paddingHorizontal: 16 giữ nội dung căn lề trái thẳng hàng tuyệt đối với cột Đã thanh toán
  paymentFooterArea: {
    marginHorizontal: -16,
    marginBottom: -16,
    marginTop: 0,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16
  },
  // 1. Style cho nhãn Phương thức thanh toán màu xám trung tính
  // 2. Cách code hoạt động: fontSize: 13, fontWeight: '400', fontFamily: FONT_REGULAR đồng bộ hoàn toàn với nhãn "Đã thanh toán"
  paymentFooterLabel: {
    fontSize: 13,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    marginBottom: 4
  },
  // 1. Style cho chữ Tiền mặt màu đen in đậm
  // 2. Cách code hoạt động: fontSize: 16, fontWeight: '700', fontFamily: FONT_BOLD
  paymentFooterValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  }
});
