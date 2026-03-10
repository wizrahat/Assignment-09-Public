import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { differenceInDays, format } from "date-fns";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    width: "100%",
  },
  header: {
    backgroundColor: "#2A7B7B",
    padding: 20,
    color: "white",
    marginBottom: 5,
    borderBottom: 2,
    borderColor: "orange",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: 5,
  },
  logoLetter: {
    backgroundColor: "white",
    color: "#2A7B7B",
    padding: 4,
    fontWeight: "bold",
    fontSize: 20,
  },
  logoText: {
    fontSize: 10,
    lineHeight: 1.2,
  },
  hotelName: {
    color: "#2A7B7B",
    fontSize: 20,
    marginBottom: 20,
    paddingBottom: 8,
    borderBottom: 1,
    fontWeight: "extrabold",
    borderColor: "gray",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: "#2A7B7B",
    fontSize: 16,
    marginBottom: 10,
    fontWeight: "extrabold",
  },
  infoBox: {
    backgroundColor: "#fcfcfc",
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginBottom: 10,
    borderRadius: 6,
    columnGap: 5,
  },
  grid: {
    flexDirection: "row",
    gap: 40,
  },
  gridColumn: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    marginBottom: 6,
  },
  label: {
    color: "#666666",
    fontSize: 12,
    width: 65,
  },
  text: {
    fontSize: 12,
    flex: 1,
  },
  paymentSummary: {
    backgroundColor: "#2A7B7B",
    color: "white",
    paddingHorizontal: 25,
    paddingVertical: 25,
    marginBottom: 13,
    borderRadius: 6,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    fontSize: 12,
    rowGap: 7,
  },
  paymentTotal: {
    borderTop: 1,
    borderColor: "white",
    paddingTop: 10,
    marginTop: 10,
  },
  footer: {
    fontSize: 10,
    borderTop: 1,
    borderColor: "gray",
    paddingTop: 14,
    marginTop: "auto",
  },
});

export const BookingPDF = ({ booking, hotel, session }) => {
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), "MM/dd/yyyy");
    } catch {
      return "Date not available";
    }
  };

  const nights = differenceInDays(
    new Date(booking?.checkout),
    new Date(booking?.checkin)
  );
  const totalPrice = hotel?.pricePerNight * nights;
  const cleaningFee = 17;
  const serviceFee = 51;
  const totalAmount = totalPrice + cleaningFee + serviceFee;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.logo}>
              <Text style={styles.logoLetter}>B</Text>
              <View>
                <Text style={styles.logoText}>Hotel</Text>
                <Text style={styles.logoText}>Booking</Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  marginBottom: 4,
                  paddingRight: 35,
                  fontWeight: "extrabold",
                }}
              >
                Booking Receipt
              </Text>
              <View
                style={{
                  flexDirection: "column",
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: "bold" }}>
                  Booking ID: #{booking?.id}
                </Text>
                <Text style={{ fontSize: 10, fontWeight: "bold" }}>
                  Date: {formatDate(booking?.bookingDate)}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <View
          style={{
            padding: 40,
          }}
        >
          <Text style={styles.hotelName}>{hotel.name}</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Guest Information</Text>
            <View style={styles.infoBox}>
              <View style={styles.row}>
                <Text style={styles.label}>Name:</Text>
                <Text style={styles.text}>{session?.user?.name}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Email:</Text>
                <Text style={styles.text}>{session?.user?.email}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Reservation Details</Text>
            <View style={styles.infoBox}>
              <View style={styles.grid}>
                <View style={styles.gridColumn}>
                  <View style={styles.row}>
                    <Text style={styles.label}>Check-in:</Text>
                    <Text style={styles.text}>
                      {formatDate(booking?.checkin)}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Text style={styles.label}>Nights:</Text>
                    <Text style={styles.text}>{nights}</Text>
                  </View>
                </View>
                <View style={styles.gridColumn}>
                  <View style={styles.row}>
                    <Text style={styles.label}>Check-out:</Text>
                    <Text style={styles.text}>
                      {formatDate(booking?.checkout)}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Text style={styles.label}>Guests:</Text>
                    <Text style={styles.text}>{booking?.guests}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Billing Address</Text>
            <View style={styles.infoBox}>
              <View style={styles.grid}>
                <View style={styles.gridColumn}>
                  <View style={styles.row}>
                    <Text style={styles.label}>Street:</Text>
                    <Text style={styles.text}>
                      {booking?.paymentDetails?.streetAddress}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Text style={styles.label}>City:</Text>
                    <Text style={styles.text}>
                      {booking?.paymentDetails?.city}
                    </Text>
                  </View>
                </View>
                <View style={styles.gridColumn}>
                  <View style={styles.row}>
                    <Text style={styles.label}>State:</Text>
                    <Text style={styles.text}>
                      {booking?.paymentDetails?.state}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Text style={styles.label}>ZIP Code:</Text>
                    <Text style={styles.text}>
                      {booking?.paymentDetails?.zipCode}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.paymentSummary}>
            <Text
              style={{ fontSize: 16, marginBottom: 14, fontWeight: "bold" }}
            >
              Payment Summary
            </Text>
            <View style={styles.paymentRow}>
              <Text>
                Room Rate ({nights} nights × ${hotel?.pricePerNight})
              </Text>
              <Text>${totalPrice}</Text>
            </View>
            <View style={styles.paymentRow}>
              <Text>Cleaning Fee</Text>
              <Text>${cleaningFee}</Text>
            </View>
            <View style={styles.paymentRow}>
              <Text>Service Fee</Text>
              <Text>${serviceFee}</Text>
            </View>
            <View style={[styles.paymentRow, styles.paymentTotal]}>
              <Text style={{ fontWeight: "bold" }}>Total Amount</Text>
              <Text style={{ fontWeight: "bold" }}>${totalAmount}</Text>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={{ fontWeight: "bold", marginBottom: 2 }}>
              {hotel.name}
            </Text>
            <Text style={{ marginBottom: 2 }}>{hotel.location}</Text>
            <Text>Tel: +1 234 567 8900 | Email: contact@Hotel_Booking.com</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};
