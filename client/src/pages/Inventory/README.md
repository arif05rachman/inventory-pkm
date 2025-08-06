# Inventory Management Page

## Overview
The Inventory Management page provides comprehensive functionality for managing medicine inventory in the Puskesmas system. It includes CRUD operations, real-time statistics, search and filtering capabilities, and expiry date monitoring.

## Features

### 📊 Dashboard Statistics
- **Total Items**: Shows the total number of inventory items
- **Total Quantity**: Displays the sum of all quantities across all items
- **Low Stock Items**: Highlights items with quantity less than 10
- **Expired Items**: Shows items that have expired or are near expiry

### 🔍 Search and Filtering
- **Search**: Search by medicine name, batch number, or supplier
- **Status Filter**: Filter by status (Available, Low Stock, Expired)
- **Real-time filtering**: Results update as you type

### 📋 Data Management
- **Add New Inventory**: Add new medicine inventory with all required details
- **Edit Inventory**: Update existing inventory information
- **Delete Inventory**: Remove inventory items with confirmation
- **Batch Operations**: Support for batch number tracking

### 📅 Expiry Management
- **Expiry Date Tracking**: Visual indicators for expiry dates
- **Near Expiry Warning**: Items expiring within 30 days are highlighted
- **Expired Items**: Clear marking of expired items
- **Status Updates**: Automatic status updates based on expiry and quantity

### 💰 Financial Tracking
- **Purchase Price**: Track purchase prices for each batch
- **Supplier Information**: Maintain supplier details
- **Purchase Date**: Record when items were purchased

## Data Structure

### Inventory Item Fields
- **Medicine**: Reference to medicine from medicine catalog
- **Batch Number**: Unique batch identifier
- **Quantity**: Current stock quantity
- **Expiry Date**: When the medicine expires
- **Purchase Date**: When the medicine was purchased
- **Supplier**: Supplier/vendor information
- **Purchase Price**: Cost per unit
- **Status**: Available, Low Stock, or Expired

### Status Logic
- **Available**: Quantity > 10 and not expired
- **Low Stock**: Quantity < 10 and not expired
- **Expired**: Past expiry date

## API Integration

### Endpoints Used
- `GET /api/inventories` - Fetch all inventory items
- `POST /api/inventories` - Create new inventory item
- `PUT /api/inventories/:id` - Update inventory item
- `DELETE /api/inventories/:id` - Delete inventory item
- `GET /api/medicines` - Fetch medicines for dropdown

### Data Flow
1. **Load**: Fetch inventories and medicines on page load
2. **Create**: Submit form data to create new inventory
3. **Update**: Submit form data to update existing inventory
4. **Delete**: Confirm deletion and remove from database
5. **Refresh**: Invalidate queries and refetch data

## UI Components

### Main Components
- **Statistics Cards**: Display key metrics
- **Search and Filter Bar**: Search and filter controls
- **Data Table**: Main inventory listing with actions
- **Modal Form**: Add/Edit inventory form

### Interactive Elements
- **Action Buttons**: Add, Edit, Delete, Refresh
- **Status Tags**: Color-coded status indicators
- **Expiry Indicators**: Visual warnings for expiry dates
- **Confirmation Dialogs**: Safe deletion with confirmation

## Usage Instructions

### Adding New Inventory
1. Click "Tambah Inventaris" button
2. Fill in all required fields:
   - Select medicine from dropdown
   - Enter batch number
   - Set quantity
   - Enter purchase price
   - Select expiry date
   - Enter purchase date
   - Add supplier information
   - Set status (defaults to "Available")
3. Click "Simpan" to save

### Editing Inventory
1. Click the edit icon (pencil) next to any inventory item
2. Modify the desired fields
3. Click "Perbarui" to save changes

### Deleting Inventory
1. Click the delete icon (trash) next to any inventory item
2. Confirm deletion in the popup dialog
3. Item will be permanently removed

### Searching and Filtering
1. Use the search box to find items by name, batch, or supplier
2. Use the status dropdown to filter by status
3. Results update automatically as you type or select

## Technical Implementation

### State Management
- **React Query**: For server state management
- **Local State**: For UI state (modals, forms, filters)
- **Form State**: Ant Design Form for form management

### Error Handling
- **API Errors**: Displayed as toast messages
- **Validation Errors**: Form-level validation
- **Network Errors**: Graceful error handling

### Performance
- **Optimistic Updates**: Immediate UI updates
- **Background Refetching**: Automatic data refresh
- **Pagination**: Efficient data loading

## Dependencies
- **Ant Design**: UI components and icons
- **React Query**: Data fetching and caching
- **Day.js**: Date manipulation
- **Axios**: HTTP client for API calls

## Future Enhancements
- **Bulk Operations**: Import/export functionality
- **Advanced Analytics**: Trend analysis and reporting
- **Automated Alerts**: Email/SMS notifications for low stock/expiry
- **Barcode Integration**: Scan barcodes for quick entry
- **Inventory History**: Track all changes and movements 