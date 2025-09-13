import { useState } from 'react';
import axios from 'axios';

// This is the base URL for your backend. Change the port if yours is different.
const API_BASE_URL = 'http://localhost:3000';

const TradeEntry = () => {
  // State to manage the form data
  const [tradeData, setTradeData] = useState({
    date: new Date().toISOString().split('T')[0], // Default to today's date
    symbol: '',
    open_time: '',
    entry_price: '',
    side: 'BUY',
    lot_size: 1.0,
    entry_price: '',
    exit_time: '',
    exit_price: '',
    stop_loss: '',
    take_profit: '',
    profit_loss: '',
    fees: '',
    account_name: '',
    account_type: '',
    balance_before : '',
    timeframe: '',
    strategy: '',
    risk_per_trade: '',
    notes: '',
    trade_type: '',
  });
  const [message, setMessage] = useState('');

  // Handler to update form state when inputs change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTradeData({
      ...tradeData,
      [name]: value,
    });
  };

  // Handler to submit the form data to the backend
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent the browser from refreshing
    setMessage('Sending trade...');

    try {
      // Send a POST request to your backend API
      const response = await axios.post(`${API_BASE_URL}/api/trades`, tradeData);
      setMessage(`Success! ${response.data.message}`);
      // Clear the form after successful submission
      setTradeData({
        date: new Date().toISOString().split('T')[0], // Default to today's date
        symbol: '',
        open_time: '',
        entry_price: '',
        side: 'BUY',
        lot_size: 1.0,
        entry_price: '',
        exit_time: '',
        exit_price: '',
        stop_loss: '',
        take_profit: '',
        profit_loss: '',
        fees: '',
        account_name: '',
        account_type: '',
        balance_before: '',
        timeframe: '',
        strategy: '',
        risk_per_trade: '',
        notes: '',
        trade_type: '',
      });
    } catch (error) {
      console.error('There was an error!', error);
      setMessage('Error submitting trade: ' + (error.response?.data?.error || error.message));
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold underline mb-6">Trading Journal</h1>
      
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="date">
            Date
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="date"
            name="date"
            type="date"
            value={tradeData.date}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="symbol">
            Symbol (e.g., EUR/USD)
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="symbol"
            name="symbol"
            type="text"
            placeholder="EUR/USD"
            value={tradeData.symbol}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="open_time">
            Open Time
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="open_time"
            name="open_time"
            type="datetime-local"
            value={tradeData.open_time}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="entry_price">
            Entry Price
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="entry_price"
            name="entry_price"
            type="number"
            step="0.00001"
            placeholder="1.10500"
            value={tradeData.entry_price}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="exit_time">
            Exit Time
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="exit_time"
            name="exit_time"
            type="datetime-local"
            value={tradeData.exit_time}
            onChange={handleInputChange}
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="exit_price">
            Exit Price
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="exit_price"
            name="exit_price"
            type="number"
            step="0.00001"
            placeholder="1.10700"
            value={tradeData.exit_price}
            onChange={handleInputChange}
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="side">
            Direction
          </label>
          <select
            className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="side"
            name="side"
            value={tradeData.side}
            onChange={handleInputChange}
          >
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="lot_size">
            Lot Size
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="lot_size"
            name="lot_size"
            type="number"
            step="0.01"
            value={tradeData.lot_size}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="entry_price">
            Entry Price
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="entry_price"
            name="entry_price"
            type="number"
            step="0.00001"
            placeholder="1.10500"
            value={tradeData.entry_price}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="flex items-center justify-between">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            type="submit"
          >
            Add Trade
          </button>
        </div>
      </form>

      {message && <p className="text-center">{message}</p>}
    </div>
  );
}

export default TradeEntry;