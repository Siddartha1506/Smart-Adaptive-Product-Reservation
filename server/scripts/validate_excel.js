const axios = require('axios');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

async function validateExcel() {
    console.log('--- Phase 6: Excel Validation Report ---');
    try {
        // 1. Fetch the Excel file from the API
        const response = await axios.get('http://localhost:5000/api/export/excel', {
            responseType: 'arraybuffer',
            headers: { 'user-id': 1 }
        });

        const workbook = XLSX.read(response.data, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

        if (data.length === 0) {
            console.log('❌ Error: No data found in Excel export. (Did you trigger deals yet?)');
            return;
        }

        console.log(`✅ Success: Exported ${data.length} products to Excel.`);

        let allValid = true;

        data.slice(0, 3).forEach((row, index) => {
            console.log(`\nValidating Row ${index + 1}: ${row['Product Name']}`);
            
            // Helper to parse DD/MM/YYYY
            const parseDate = (str) => {
                if (!str || str === 'N/A') return null;
                const parts = str.split('/');
                if (parts.length !== 3) return new Date(str);
                // Assume DD/MM/YYYY (common on non-US systems)
                // If it fails, fallback to standard
                const d = new Date(parts[2], parts[1] - 1, parts[0]);
                return isNaN(d.getTime()) ? new Date(str) : d;
            };

            const orderDate = parseDate(row['Order Date']);
            const startDate = parseDate(row['Reservation Start']);
            const endDate = parseDate(row['Reservation End']);

            // Validate Slider Default logic: Lowest + 25% * (Current - Lowest)
            const low = row['Lowest Price Last Year'];
            const cur = row['Current Price'];
            const expectedFrequent = Math.floor(low + (cur - low) * 0.25);
            if (row['Most Frequent Price'] === expectedFrequent) {
                console.log(`  ✅ Most Frequent Price matches logic: ${row['Most Frequent Price']}`);
            } else {
                console.log(`  ❌ Most Frequent Price mismatch: Expected ${expectedFrequent}, Got ${row['Most Frequent Price']}`);
                allValid = false;
            }

            // Validate Order Dates
            if (orderDate) {
                if (orderDate >= startDate && orderDate <= endDate) {
                    console.log(`  ✅ Order Date is within reservation period: ${row['Order Date']}`);
                } else {
                    console.log(`  ❌ Order Date out of range: ${row['Order Date']} (Range: ${row['Reservation Start']} - ${row['Reservation End']})`);
                    console.log(`     Debug: Start: ${startDate.toDateString()}, Order: ${orderDate.toDateString()}, End: ${endDate.toDateString()}`);
                    allValid = false;
                }
            } else {
                console.log(`  ⚠️  No order placed for this item.`);
            }

            // Validate Notification
            const target = row['Target Price'];
            const isHit = cur <= target;
            const expectedNotify = isHit ? '✅ Target Reached' : '⏳ Tracking';
            if (row['Notification'] === expectedNotify) {
                console.log(`  ✅ Notification status correct: ${row['Notification']}`);
            } else {
                console.log(`  ❌ Notification mismatch: Expected ${expectedNotify}, Got ${row['Notification']}`);
                allValid = false;
            }
        });

        if (allValid) {
            console.log('\n--- OVERALL STATUS: ✅ ALL CHECKS PASSED ---');
        } else {
            console.log('\n--- OVERALL STATUS: ❌ SOME CHECKS FAILED ---');
        }

    } catch (err) {
        console.error('❌ Validation Failed:', err.message);
    }
}

validateExcel();
