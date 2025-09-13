import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000';

const TradeList = () => {
  const [trades, setTrades] = useState([]);

  // Function to fetch trades from the backend
  const fetchTrades = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/trades`);
      setTrades(response.data.data); // Assuming your backend sends { data: [] }
    } catch (error) {
      console.error('Error fetching trades:', error);
    }
  };

  // Fetch trades when the component loads
  useEffect(() => {
    fetchTrades();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Trade History</h1>
      <table className="min-w-full table-auto">
        <thead>
          <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
            <th className="py-3 px-6 text-left">Date</th>
            <th className="py-3 px-6 text-left">Symbol</th>
            <th className="py-3 px-6 text-left">Side</th>
            <th className="py-3 px-6 text-left">Entry Price</th>
            <th className="py-3 px-6 text-left">P/L</th>
          </tr>
        </thead>
        <tbody className="text-gray-600 text-sm font-light">
          {trades.map((trade) => (
            <tr key={trade.id} className="border-b border-gray-200 hover:bg-gray-100">
              <td className="py-3 px-6 text-left">{trade.open_time}</td>
              <td className="py-3 px-6 text-left">{trade.symbol}</td>
              <td className="py-3 px-6 text-left">{trade.side}</td>
              <td className="py-3 px-6 text-left">{trade.entry_price}</td>
              <td className={`py-3 px-6 text-left ${trade.profit_loss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                ${trade.profit_loss}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default TradeList