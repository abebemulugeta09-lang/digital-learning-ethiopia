import { useEffect, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebase";
import { QRCodeSVG } from "qrcode.react";

const translations = {
  am: {
    title: "የእኔ ሰርተፊኬቶች",
    loading: "በመጫን ላይ...",
    empty: "እስካሁን ሰርተፊኬት አላገኘህም።",
    print: "PDF አውርድ / አትም",
    printError: "ሰርተፊኬቱን PDF ማድረግ አልተቻለም። እንደገና ሞክር።",
    error: "ሰርተፊኬቶችን መጫን አልተቻለም።"
  },
  en: {
    title: "My Certificates",
    loading: "Loading...",
    empty: "You have not earned a certificate yet.",
    print: "Download / print PDF",
    printError: "Could not create the certificate PDF. Please try again.",
    error: "Could not load certificates."
  },
  om: {
    title: "Ragaa Koo",
    loading: "Fe'amaa jira...",
    empty: "Ammaaf ragaa hin arganne.",
    print: "PDF buusi / maxxansi",
    printError: "PDF ragaa uumuu hin dandeenye. Maaloo irra deebi’ii yaali.",
    error: "Ragaa fe'uun hin danda'amne."
  }
};

function getDate(value, language = "en") {
  if (!value) return "—";
  let date;
  if (typeof value === "string" || typeof value === "number") date = new Date(value);
  else if (typeof value.toDate === "function") date = value.toDate();
  else if (typeof value.seconds === "number") date = new Date(value.seconds * 1000);
  else if (typeof value._seconds === "number") date = new Date(value._seconds * 1000);
  if (!date || Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(language === "am" ? "am-ET" : language === "om" ? "om-ET" : "en", {
    day: "2-digit", month: "long", year: "numeric"
  });
}

export default function Certificates({ user, language = "am" }) {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [printError, setPrintError] = useState("");
  const [printingId, setPrintingId] = useState("");
  const t = translations[language] || translations.am;

  async function printCertificate(certificate, card) {
    const content = card?.querySelector(".certificate-content");
    if (!content || printingId) return;

    setPrintingId(certificate.id);
    setPrintError("");
    try {
      // Render the actual certificate to an image first. This preserves
      // Amharic/Oromo glyphs and the QR code in Android WebView PDFs.
      await document.fonts?.ready;
      const canvas = await html2canvas(content, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false
      });
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageWidth = 297;
      const pageHeight = 210;
      const margin = 8;
      const imageWidth = pageWidth - margin * 2;
      const imageHeight = canvas.height * imageWidth / canvas.width;
      const fittedHeight = Math.min(imageHeight, pageHeight - margin * 2);
      const fittedWidth = canvas.width * fittedHeight / canvas.height;
      const x = (pageWidth - fittedWidth) / 2;
      const y = (pageHeight - fittedHeight) / 2;
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.96), "JPEG", x, y, fittedWidth, fittedHeight);
      const safeCode = String(certificate.certificateCode || certificate.id).replace(/[^a-z0-9_-]/gi, "-");
      pdf.save(`Digital-Learning-Certificate-${safeCode}.pdf`);
    } catch (err) {
      console.error("Certificate PDF generation error:", err);
      setPrintError(t.printError);
    } finally {
      setPrintingId("");
    }
  }

  useEffect(() => {
    let active = true;
    async function loadCertificates() {
      if (!user?.uid) {
        setCertificates([]);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        const q = query(collection(db, "certificates"), where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        const items = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
        const millis = value => {
          if (!value) return 0;
          if (typeof value === "string" || typeof value === "number") return new Date(value).getTime() || 0;
          if (typeof value.toMillis === "function") return value.toMillis();
          if (typeof value.seconds === "number") return value.seconds * 1000;
          return 0;
        };
        items.sort((a, b) => millis(b.issuedAt || b.createdAt) - millis(a.issuedAt || a.createdAt));
        if (active) setCertificates(items);
      } catch (err) {
        console.error("Certificate loading error:", err);
        if (active) setError(t.error);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCertificates();
    return () => { active = false; };
  }, [user?.uid, language]);

  return (
    <section className="certificates-page">
      <h2 className="certificates-heading">{t.title}</h2>
      {loading && <p>{t.loading}</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && certificates.length === 0 && <p>{t.empty}</p>}

      {printError && <p role="alert">{printError}</p>}\n      <div className="certificate-list">
        {certificates.map(certificate => {
          const code = certificate.certificateCode || certificate.id;
          // Always encode the public website URL, never the Android WebView localhost origin.\n          const verifyUrl = `https://digital-learning-ethiopia-platform.vercel.app/?verify=${encodeURIComponent(code)}`;
          return (
            <article className="certificate-card" key={certificate.id}>
              <div className="certificate-content">
                <div className="certificate-brand">DIGITAL LEARNING ETHIOPIA</div>
                <div className="certificate-rule" />
                <p className="certificate-eyebrow">CERTIFICATE OF COMPLETION</p>
                <p className="certificate-presented">THIS CERTIFICATE IS PROUDLY PRESENTED TO</p>
                <h1 className="certificate-student">{certificate.userName || user?.displayName || "Learner"}</h1>
                <p className="certificate-for">FOR SUCCESSFULLY COMPLETING</p>
                <h2 className="certificate-course">{certificate.courseTitle || "Course"}</h2>
                <p className="certificate-platform">COURSE ON THE DIGITAL LEARNING ETHIOPIA PLATFORM</p>
                <div className="certificate-footer">
                  <div className="certificate-details">
                    <p><strong>DATE:</strong> {getDate(certificate.issuedAt || certificate.createdAt, "en")}</p>
                    <p><strong>UNIQUE CERTIFICATE ID:</strong> {code}</p>
                  </div>
                  <div className="certificate-qr">
                    <QRCodeSVG value={verifyUrl} size={112} level="H" includeMargin title="Scan to verify this certificate" />
                    <span>SCAN TO VERIFY</span>
                  </div>
                </div>
                <div className="certificate-rule certificate-bottom-rule" />
              </div>
              <button type="button" className="certificate-print-button" onClick={printCertificate}>
                {t.print}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
