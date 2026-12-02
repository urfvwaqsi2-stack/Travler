import { jsPDF } from 'jspdf';

export interface PrintableItineraryStop {
  title: string;
  location_name: string;
  arrival_date?: string | null;
  departure_date?: string | null;
  notes?: string | null;
  external_hotel_ref?: string | null;
  external_flight_ref?: string | null;
  estimated_cost?: number | null;
}

export interface PrintableItinerary {
  title: string;
  description?: string;
  start_date?: string | null;
  end_date?: string | null;
  currency?: string;
  total_budget?: number;
  itinerary_stops: PrintableItineraryStop[];
}

export function buildItineraryPdf(itinerary: PrintableItinerary): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 52;

  // Brand Header Band (Booking.com Blue)
  doc.setFillColor(235, 243, 255); // #EBF3FF
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setTextColor(0, 53, 128); // #003580
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('TripWise', 40, 40);

  doc.setTextColor(26, 26, 26); // #1A1A1A
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Your journey. Your story.', 40, 58);
  doc.text(`Generated ${new Date().toLocaleDateString()}`, pageWidth - 40, 40, { align: 'right' });

  y = 118;

  // Itinerary Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(26, 26, 26);
  doc.text(itinerary.title, 40, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const dateRange =
    itinerary.start_date || itinerary.end_date
      ? `${itinerary.start_date || 'TBD'} → ${itinerary.end_date || 'TBD'}`
      : 'Flexible travel dates';
  doc.text(
    `Dates: ${dateRange}   |   Estimated Trip Budget: ${itinerary.currency || 'USD'} ${Number(
      itinerary.total_budget || 0,
    ).toFixed(2)}`,
    40,
    y,
  );
  y += 18;

  if (itinerary.description) {
    const descLines = doc.splitTextToSize(itinerary.description, pageWidth - 80);
    doc.text(descLines, 40, y);
    y += descLines.length * 14 + 10;
  }

  // Divider
  doc.setDrawColor(141, 188, 245);
  doc.line(40, y, pageWidth - 40, y);
  y += 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(0, 108, 228);
  doc.text(`Itinerary Stops (${itinerary.itinerary_stops.length})`, 40, y);
  y += 20;

  itinerary.itinerary_stops.forEach((stop, index) => {
    if (y > 740) {
      doc.addPage();
      y = 50;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(26, 26, 26);
    doc.text(`${index + 1}. ${stop.title} — ${stop.location_name}`, 40, y);
    y += 15;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const dates = `${stop.arrival_date || 'Arrival TBD'} to ${stop.departure_date || 'Departure TBD'}`;
    const cost = `${itinerary.currency || 'USD'} ${Number(stop.estimated_cost || 0).toFixed(2)}`;
    doc.text(`Dates: ${dates}   |   Cost: ${cost}`, 52, y);
    y += 14;

    if (stop.external_flight_ref || stop.external_hotel_ref) {
      const refs = [
        stop.external_flight_ref ? `Flight Ref: ${stop.external_flight_ref}` : '',
        stop.external_hotel_ref ? `Hotel Ref: ${stop.external_hotel_ref}` : '',
      ]
        .filter(Boolean)
        .join('   |   ');
      doc.text(refs, 52, y);
      y += 14;
    }

    if (stop.notes) {
      const noteLines = doc.splitTextToSize(`Notes: ${stop.notes}`, pageWidth - 100);
      doc.text(noteLines, 52, y);
      y += noteLines.length * 13;
    }

    y += 10;
  });

  return doc;
}

export function downloadItineraryPdf(itinerary: PrintableItinerary): void {
  const doc = buildItineraryPdf(itinerary);
  const safeName = itinerary.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  doc.save(`${safeName || 'roamora-itinerary'}.pdf`);
}
