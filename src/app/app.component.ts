import { Component, OnInit } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


export interface MenuItem {
  name: string;
  price: number;
  color: string;
  icon: string;
}
 
export interface BillItem {
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  orderId: string;
  customerName: string;
  items: BillItem[];
  total: number;
  orderDate: string;
}



@Component({
  selector: 'app-root',
  templateUrl:'./app.component.html',
  // ,
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {

  showPopup = false;

  ngOnInit() {
    this.loadSavedOrders();
  }

  openPopup() {
    this.loadSavedOrders();
    this.showPopup = true;
  }

  closePopup() {
    this.showPopup = false;
  }

  menuItems: MenuItem[] = [
   
    { name: 'Idly',        price: 30, color: '#B71C1C', icon: 'ti ti-bowl' },
    { name: 'Dosa',        price: 50, color: '#C62828', icon: 'ti ti-pancake' },
    { name: 'Masala Dosa', price: 70, color: '#D32F2F', icon: 'ti ti-soup' },
    { name: 'Pesarattu',   price: 70, color: '#E53935', icon: 'ti ti-soup' },
    { name: 'Vada',        price: 25, color: '#EF5350', icon: 'ti ti-circle-dot' },
    { name: 'Poori',       price: 60, color: '#F44336', icon: 'ti ti-flying-saucer' },
    { name: 'Upma',        price: 40, color: '#E57373', icon: 'ti ti-toaster' },
    { name: 'Tea',         price: 15, color: '#FF5252', icon: 'ti ti-cup' },
    { name: 'Coffee',      price: 20, color: '#FF1744', icon: 'ti ti-coffee' }

  ];
 
  bill: BillItem[] = [];
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedDate: string = '';

  saveOrder() {
    const storedOrders: Order[] = JSON.parse(
      localStorage.getItem('orders') || '[]'
    );

    const order: Order = {
      orderId: 'ORD' + Date.now(),
      customerName: 'Walk In Customer',
      items: [...this.bill],
      total: this.total,
      orderDate: new Date().toISOString()
    };

    storedOrders.push(order);
    localStorage.setItem('orders', JSON.stringify(storedOrders));

    alert('Order Saved');
    this.orders = storedOrders;
    this.filterOrders();
  }

  loadSavedOrders() {
    this.orders = JSON.parse(localStorage.getItem('orders') || '[]');
    this.filterOrders();
  }

  filterOrders() {
    if (!this.selectedDate) {
      this.filteredOrders = [...this.orders];
      return;
    }

    this.filteredOrders = this.orders.filter(order =>
      order.orderDate.slice(0, 10) === this.selectedDate
    );
  }


 
  get total(): number {
    return this.bill.reduce((sum, item) => sum + item.price * item.qty, 0);
  }
 
  addItem(menuItem: MenuItem): void {
    const existing = this.bill.find(b => b.name === menuItem.name);
    if (existing) {
      existing.qty++;
    } else {
      this.bill.push({ name: menuItem.name, price: menuItem.price, qty: 1 });
    }
  }
 
  removeItem(billItem: BillItem): void {
    if (billItem.qty > 1) {
      billItem.qty--;
    } else {
      this.bill = this.bill.filter(b => b.name !== billItem.name);
    }
  }
 
  clearBill(): void {
    this.bill = [];
  }
 
 downloadBill(): void {

  if (this.bill.length === 0) {
    alert('No items added');
    return;
  }

  const doc = new jsPDF();

  const billNo =
    Math.floor(Math.random() * 90000) + 10000;

  const date =
    new Date().toLocaleString('en-IN');

  // Header
  doc.setFillColor(255, 87, 34);
  doc.rect(0, 0, 210, 25, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');

  doc.text(
    'SRI LAKSHMI TIFFIN CENTER',
    105,
    15,
    { align: 'center' }
  );

  doc.setTextColor(0, 0, 0);

  doc.setFontSize(11);

  doc.text(`Bill No : ${billNo}`, 14, 40);
  doc.text(`Date : ${date}`, 120, 40);

  const rows = this.bill.map(item => [

    item.name,

    item.qty.toString(),

    item.price.toString(),

    (item.qty * item.price).toString()

  ]);

  autoTable(doc, {

    startY: 50,

    head: [[
      'Item',
      'Qty',
      'Rate',
      'Amount'
    ]],

    body: rows,

    theme: 'grid',

    headStyles: {
      fillColor: [33, 150, 243]
    }

  });

  const finalY =
    (doc as any).lastAutoTable.finalY;

  // Total Box
  doc.setFillColor(25, 135, 84);

  doc.rect(
    120,
    finalY + 10,
    70,
    12,
    'F'
  );

  doc.setTextColor(255, 255, 255);

  doc.setFontSize(14);

  doc.text(
    `TOTAL : ₹${this.total}`,
    155,
    finalY + 18,
    { align: 'center' }
  );

  // Footer
  doc.setTextColor(0, 0, 0);

  doc.setFontSize(11);

  doc.text(
    'Thank You! Visit Again',
    105,
    finalY + 40,
    { align: 'center' }
  );

  doc.setFontSize(9);

  doc.text(
    'Powered By Tiffin Center POS',
    105,
    finalY + 48,
    { align: 'center' }
  );
this.saveOrder();
  doc.save(`Bill_${billNo}.pdf`);
}}
