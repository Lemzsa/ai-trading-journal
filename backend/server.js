// Import the necessary modules
const express = require('express');
const sqlite3 = require('sqlite3').verbose();

// Initialize the Express app
const app = express();
const port = 3000;

// Middleware: This allows us to parse JSON data from the request body (important for POST/PUT)
app.use(express.json());

// Connect to the SQLite database
// If 'database.db' doesn't exist, it will be created.
const db = new sqlite3.Database('database.db', (err) => {
    if (err) {
        return console.error(err.message);
    }
    console.log('Connected to the SQLite database.');
    // Drop the table if it already exists to start fresh each time
    // db.run(`DROP TABLE IF EXISTS trades`);
    // Create the trades table if it doesn't exist
    db.run(`CREATE TABLE IF NOT EXISTS trades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        symbol TEXT NOT NULL,
        open_time TEXT NOT NULL,
        side TEXT NOT NULL,
        lot_size REAL NOT NULL,
        exit_time TEXT,
        entry_price REAL NOT NULL,
        exit_price REAL,
        stop_loss REAL,
        take_profit REAL,
        profit_loss REAL,
        fees REAL,
        Account_name TEXT,
        Account_Type TEXT,
        Balance_Before_Trade REAL,
        timeframe TEXT,
        strategy TEXT,
        risk_per_trade REAL,
        notes TEXT,
        trade_type TEXT,
        Win_Loss TEXT,
        Trade_Duration TEXT,
        Risk_to_Reward_Ratio TEXT,
        Pips_Gained_Lost TEXT,
        Session TEXT,
        Weekday TEXT,
        Week_Number INTEGER,
        Month TEXT,
        Year INTEGER,
        Balance_After_Trade REAL
    )`, (err) => {
        if (err) {
            console.error("Error creating table:", err.message);
        } else {
            console.log('Trades table ensured to exist.');
        }
    });
});

// 1. DEFINE YOUR ROUTES HERE (BEFORE app.listen!)

// 1.1 Root endpoint - sanity check
app.get('/', (req, res) => {
    res.send('Trading API is running. Use /trades to fetch trades.');
});

// 1.2 GET - Retrieve all trades
app.get('/api/trades', (req, res) => {
    console.log("GET /api/trades request received!"); // This will help with debugging
    const sql = `SELECT * FROM trades ORDER BY open_time DESC`;

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        // Send back the trades as JSON
        res.json({
            message: 'Success', // Simple success message for the frontend
            data: rows // Send back the array of trades when successful
        });
    });
});

// 1.3 POST - Create a new trade
app.post('/api/trades', (req, res) => {
    // Data comes from the request body sent by the frontend
    const {
        date, symbol, open_time, side, lot_size, exit_time, entry_price, exit_price,
        stop_loss, take_profit, fees, account_name, account_type, balance_before_trade,
        timeframe, strategy, risk_per_trade, notes, trade_type
    } = req.body;

    // 1. VALIDATION: Check for the most critical required fields
    if (!symbol || !open_time || !side || !lot_size || !entry_price || !balance_before_trade) {
        return res.status(400).json({ error: 'Missing required fields (symbol, open_time, side, lot_size, entry_price, balance_before_trade are required)' });
    }

    // 2. CALCULATE profit_loss (The core of your journal!)
    //    This is a simple calculation. You can make it more complex later.
    let profit_loss;
    if (exit_price) { // Only calculate PnL if the trade is closed
        if (side.toUpperCase() === 'BUY') {
            profit_loss = (exit_price - entry_price) * lot_size;
        } else if (side.toUpperCase() === 'SELL') {
            profit_loss = (entry_price - exit_price) * lot_size;
        }
        // Subtract fees if they exist
        if (fees) profit_loss -= fees;
    } else {
        profit_loss = null; // Trade is still open
    }

    // 3. USE YOUR HELPER FUNCTIONS to calculate all the other fields
    // (Make sure these functions are defined OUTSIDE of the endpoint, just like in your original code)
    const win_loss = determineWinLoss(profit_loss);
    const trade_duration = calculateTradeDuration(open_time, exit_time);
    const risk_reward_ratio = calculateRiskToRewardRatio(entry_price, stop_loss, take_profit, side);
    const pips = calculatePipsGainedLost(entry_price, exit_price, side);
    const session = determineSession(open_time);
    const weekday = getWeekday(open_time);
    const week_number = getWeekNumber(open_time);
    const month = getMonth(open_time);
    const year = getYear(open_time);
    const balance_after_trade = calculateBalanceAfterTrade(balance_before_trade, profit_loss);

    // 4. SQL Query to insert the new trade with ALL calculated fields
    const sql = `INSERT INTO trades (
        date, symbol, open_time, side, lot_size, exit_time, entry_price, exit_price, stop_loss, take_profit,
        profit_loss, fees, Account_name, Account_Type, Balance_Before_Trade, timeframe, strategy, risk_per_trade,
        notes, trade_type, Win_Loss, Trade_Duration, Risk_to_Reward_Ratio, Pips_Gained_Lost, Session, Weekday,
        Week_Number, Month, Year, Balance_After_Trade
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const params = [
        date, symbol, open_time, side, lot_size, exit_time, entry_price, exit_price, stop_loss, take_profit,
        profit_loss, fees, account_name, account_type, balance_before_trade, timeframe, strategy, risk_per_trade,
        notes, trade_type, win_loss, trade_duration, risk_reward_ratio, pips, session, weekday,
        week_number, month, year, balance_after_trade
    ];

    // 5. Run the query
    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        // If successful, send back a success message and the ID of the new trade
        res.status(201).json({
            message: 'Trade created successfully',
            data: {
                id: this.lastID,
                profit_loss: profit_loss // Sending back the calculated PnL is useful
            }
        });
    });
});

// 1.4 GET - Retrieve a single trade by ID (optional, but useful)
app.get('/api/trades/:id', (req, res) => {
    const { id } = req.params;

    // Query the database for the trade with the specified ID
    db.get(`SELECT * FROM trades WHERE id = ?`, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Trade not found' });
        }
        // If successful, send back the trade data
        res.status(200).json({
            message: 'Trade retrieved successfully',
            data: row
        });
    });
});

// 1.4 PUT - Update an existing trade by ID (optional, but useful)
app.put('/api/trades/:id', (req, res) => {
    const { id } = req.params;
    const updatedTrade = req.body;

    // Update the trade in the database
    const sql = `UPDATE trades SET
        date = ?,
        symbol = ?,
        open_time = ?,
        side = ?,
        lot_size = ?,
        exit_time = ?,
        entry_price = ?,
        exit_price = ?,
        stop_loss = ?,
        take_profit = ?,
        profit_loss = ?,
        fees = ?,
        Account_name = ?,
        Account_Type = ?,
        Balance_Before_Trade = ?,
        timeframe = ?,
        strategy = ?,
        risk_per_trade = ?,
        notes = ?,
        trade_type = ?,
        Win_Loss = ?,
        Trade_Duration = ?,
        Risk_to_Reward_Ratio = ?,
        Pips_Gained_Lost = ?,
        Session = ?,
        Weekday = ?,
        Week_Number = ?,
        Month = ?,
        Year = ?,
        Balance_After_Trade = ?
    WHERE id = ?`;

    const params = [
        updatedTrade.date,
        updatedTrade.symbol,
        updatedTrade.open_time,
        updatedTrade.side,
        updatedTrade.lot_size,
        updatedTrade.exit_time,
        updatedTrade.entry_price,
        updatedTrade.exit_price,
        updatedTrade.stop_loss,
        updatedTrade.take_profit,
        updatedTrade.profit_loss,
        updatedTrade.fees,
        updatedTrade.Account_name,
        updatedTrade.Account_Type,
        updatedTrade.Balance_Before_Trade,
        updatedTrade.timeframe,
        updatedTrade.strategy,
        updatedTrade.risk_per_trade,
        updatedTrade.notes,
        updatedTrade.trade_type,
        updatedTrade.Win_Loss,
        updatedTrade.Trade_Duration,
        updatedTrade.Risk_to_Reward_Ratio,
        updatedTrade.Pips_Gained_Lost,
        updatedTrade.Session,
        updatedTrade.Weekday,
        updatedTrade.Week_Number,
        updatedTrade.Month,
        updatedTrade.Year,
        updatedTrade.Balance_After_Trade,
        id
    ];

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(200).json({
            message: 'Trade updated successfully',
            data: {
                id: id,
                ...updatedTrade
            }
        });
    });
});

// 1.5 DELETE - Delete a trade by ID (optional, but useful)
app.delete('/api/trades/:id', (req, res) => {
    const { id } = req.params;

    // Delete the trade from the database
    db.run(`DELETE FROM trades WHERE id = ?`, [id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Trade not found' });
        }
        res.status(200).json({
            message: 'Trade deleted successfully',
            data: {
                id: id
            }
        });
    });
});

// 1.6 GET - Calculate and retrieve performance statistics (optional, advanced)
app.get('/api/performance', (req, res) => {
    const sql = `
        SELECT
            COUNT(*) AS total_trades,
            SUM(CASE WHEN profit_loss > 0 THEN 1 ELSE 0 END) AS winning_trades,
            SUM(CASE WHEN profit_loss < 0 THEN 1 ELSE 0 END) AS losing_trades,
            AVG(profit_loss) AS average_profit_loss,
            SUM(fees) AS total_fees,
            SUM(profit_loss) - SUM(fees) AS net_profit
            DIV(winning_trades, total_trades) * 100.0 AS win_rate_percentage,
            AVG(CASE WHEN profit_loss > 0 THEN profit_loss ELSE NULL END) AS average_win,
            AVG(CASE WHEN profit_loss < 0 THEN profit_loss ELSE NULL END) AS average_loss,
            DIV(average_win, ABS(average_loss)) AS average_rr,
            MAX(profit_loss) AS largest_win,
            MIN(profit_loss) AS largest_loss
        FROM trades
    `;

    db.get(sql, [], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(200).json({
            message: 'Performance statistics retrieved successfully',
            data: row
        });
    });
});

// 2. DEFINE YOUR HELPER FUNCTIONS HERE
function determineWinLoss(profit_loss) {
    if (profit_loss > 0) return 'Win';
    if (profit_loss < 0) return 'Loss';
    return 'Break-even';
}
function calculateTradeDuration(open_time, exit_time) {
    if (!exit_time) return null;
    const start = new Date(open_time);
    const end = new Date(exit_time);
    const durationMs = end - start;
    const seconds = Math.floor((durationMs / 1000) % 60);
    const minutes = Math.floor((durationMs / (1000 * 60)) % 60);
    const hours = Math.floor((durationMs / (1000 * 60 * 60)) % 24);
    const days = Math.floor(durationMs / (1000 * 60 * 60 * 24));
    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}
function calculateRiskToRewardRatio(entry_price, stop_loss, take_profit, side) {
    if (!stop_loss || !take_profit) return null;
    let risk, reward;
    if (side === 'BUY') {
        risk = entry_price - stop_loss;
        reward = take_profit - entry_price;
    } else {
        risk = stop_loss - entry_price;
        reward = entry_price - take_profit;
    }
    return (reward / risk).toFixed(2);
}
function calculatePipsGainedLost(entry_price, exit_price, side) {
    if (!exit_price) return null;
    const pipValue = 0.0001; // Adjust for JPY pairs if needed
    if (side === 'BUY') {
        return ((exit_price - entry_price) / pipValue).toFixed(1);
    } else {
        return ((entry_price - exit_price) / pipValue).toFixed(1);
    }
}
function determineSession(open_time) {
    const hour = new Date(open_time).getUTCHours();
    if (hour >= 5 && hour < 12) return 'London';
    if (hour >= 12 && hour < 21) return 'New York';
    return 'Tokyo';
}
function getWeekday(open_time) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date(open_time).getUTCDay()];
}
function getWeekNumber(open_time) {
    const date = new Date(open_time);
    const firstDayOfYear = new Date(date.getUTCFullYear(), 0, 1);
    const days = Math.floor((date - firstDayOfYear) / (1000 * 60 * 60 * 24));
    return Math.ceil((days + firstDayOfYear.getUTCDay() + 1) / 7);
}
function getMonth(open_time) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[new Date(open_time).getUTCMonth()];
}
function getYear(open_time) {
    return new Date(open_time).getUTCFullYear();
}
function calculateBalanceAfterTrade(balance_before, profit_loss) {
    if (balance_before == null || profit_loss == null) return null;
    return (balance_before + profit_loss).toFixed(2);
}

// Start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});