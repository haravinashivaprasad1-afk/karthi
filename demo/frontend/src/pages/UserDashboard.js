import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { accountAPI, transactionAPI } from '../services/api';

const UserDashboard = ({ user, onLogout }) => {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('accounts');
  const [loading, setLoading] = useState(true);

  const [newAccount, setNewAccount] = useState({ accountType: 'SAVINGS' });
  const [depositData, setDepositData] = useState({ accountNumber: '', amount: '', description: '' });
  const [withdrawData, setWithdrawData] = useState({ accountNumber: '', amount: '', description: '' });
  const [transferData, setTransferData] = useState({
    fromAccountNumber: '',
    toAccountNumber: '',
    amount: '',
    description: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [accountsRes, transactionsRes] = await Promise.all([
        accountAPI.getAll(),
        transactionAPI.getAll(),
      ]);
      setAccounts(accountsRes.data);
      setTransactions(transactionsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      await accountAPI.create(newAccount);
      toast.success('Account created successfully!');
      setNewAccount({ accountType: 'SAVINGS' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create account');
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    try {
      await accountAPI.deposit(depositData);
      toast.success('Deposit successful!');
      setDepositData({ accountNumber: '', amount: '', description: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Deposit failed');
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    try {
      await accountAPI.withdraw(withdrawData);
      toast.success('Withdrawal successful!');
      setWithdrawData({ accountNumber: '', amount: '', description: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Withdrawal failed');
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    try {
      await transactionAPI.transfer(transferData);
      toast.success('Transfer successful!');
      setTransferData({ fromAccountNumber: '', toAccountNumber: '', amount: '', description: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Transfer failed');
    }
  };

  if (loading) return <div style={styles.loading}>Loading...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Welcome, {user.fullName}</h1>
        <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
      </div>

      <div style={styles.tabs}>
        <button
          style={activeTab === 'accounts' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('accounts')}
        >
          My Accounts
        </button>
        <button
          style={activeTab === 'transactions' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('transactions')}
        >
          Transaction History
        </button>
        <button
          style={activeTab === 'createAccount' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('createAccount')}
        >
          Create Account
        </button>
        <button
          style={activeTab === 'deposit' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('deposit')}
        >
          Deposit
        </button>
        <button
          style={activeTab === 'withdraw' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('withdraw')}
        >
          Withdraw
        </button>
        <button
          style={activeTab === 'transfer' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('transfer')}
        >
          Transfer
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'accounts' && (
          <div>
            <h2>My Accounts</h2>
            {accounts.length === 0 ? (
              <p>No accounts found. Create one to get started!</p>
            ) : (
              <div style={styles.accountList}>
                {accounts.map((account) => (
                  <div key={account.id} style={styles.accountCard}>
                    <h3>{account.accountType} Account</h3>
                    <p><strong>Account Number:</strong> {account.accountNumber}</p>
                    <p><strong>Balance:</strong> ${account.balance.toFixed(2)}</p>
                    <p><strong>Status:</strong> {account.active ? 'Active' : 'Inactive'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'transactions' && (
          <div>
            <h2>Transaction History</h2>
            {transactions.length === 0 ? (
              <p>No transactions found.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                      <td>{tx.type}</td>
                      <td>${tx.amount.toFixed(2)}</td>
                      <td>{tx.fromAccountNumber || '-'}</td>
                      <td>{tx.toAccountNumber || '-'}</td>
                      <td>{tx.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'createAccount' && (
          <div>
            <h2>Create New Account</h2>
            <form onSubmit={handleCreateAccount} style={styles.form}>
              <div style={styles.inputGroup}>
                <label>Account Type</label>
                <select
                  style={styles.input}
                  value={newAccount.accountType}
                  onChange={(e) => setNewAccount({ accountType: e.target.value })}
                >
                  <option value="SAVINGS">Savings</option>
                  <option value="CURRENT">Current</option>
                </select>
              </div>
              <button type="submit" style={styles.button}>Create Account</button>
            </form>
          </div>
        )}

        {activeTab === 'deposit' && (
          <div>
            <h2>Deposit Money</h2>
            <form onSubmit={handleDeposit} style={styles.form}>
              <div style={styles.inputGroup}>
                <label>Account Number</label>
                <select
                  style={styles.input}
                  value={depositData.accountNumber}
                  onChange={(e) => setDepositData({ ...depositData, accountNumber: e.target.value })}
                  required
                >
                  <option value="">Select Account</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.accountNumber}>{acc.accountNumber}</option>
                  ))}
                </select>
              </div>
              <div style={styles.inputGroup}>
                <label>Amount</label>
                <input
                  type="number"
                  style={styles.input}
                  value={depositData.amount}
                  onChange={(e) => setDepositData({ ...depositData, amount: e.target.value })}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>
              <div style={styles.inputGroup}>
                <label>Description</label>
                <input
                  type="text"
                  style={styles.input}
                  value={depositData.description}
                  onChange={(e) => setDepositData({ ...depositData, description: e.target.value })}
                />
              </div>
              <button type="submit" style={styles.button}>Deposit</button>
            </form>
          </div>
        )}

        {activeTab === 'withdraw' && (
          <div>
            <h2>Withdraw Money</h2>
            <form onSubmit={handleWithdraw} style={styles.form}>
              <div style={styles.inputGroup}>
                <label>Account Number</label>
                <select
                  style={styles.input}
                  value={withdrawData.accountNumber}
                  onChange={(e) => setWithdrawData({ ...withdrawData, accountNumber: e.target.value })}
                  required
                >
                  <option value="">Select Account</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.accountNumber}>{acc.accountNumber}</option>
                  ))}
                </select>
              </div>
              <div style={styles.inputGroup}>
                <label>Amount</label>
                <input
                  type="number"
                  style={styles.input}
                  value={withdrawData.amount}
                  onChange={(e) => setWithdrawData({ ...withdrawData, amount: e.target.value })}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>
              <div style={styles.inputGroup}>
                <label>Description</label>
                <input
                  type="text"
                  style={styles.input}
                  value={withdrawData.description}
                  onChange={(e) => setWithdrawData({ ...withdrawData, description: e.target.value })}
                />
              </div>
              <button type="submit" style={styles.button}>Withdraw</button>
            </form>
          </div>
        )}

        {activeTab === 'transfer' && (
          <div>
            <h2>Transfer Money</h2>
            <form onSubmit={handleTransfer} style={styles.form}>
              <div style={styles.inputGroup}>
                <label>From Account</label>
                <select
                  style={styles.input}
                  value={transferData.fromAccountNumber}
                  onChange={(e) => setTransferData({ ...transferData, fromAccountNumber: e.target.value })}
                  required
                >
                  <option value="">Select Account</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.accountNumber}>{acc.accountNumber}</option>
                  ))}
                </select>
              </div>
              <div style={styles.inputGroup}>
                <label>To Account Number</label>
                <input
                  type="text"
                  style={styles.input}
                  value={transferData.toAccountNumber}
                  onChange={(e) => setTransferData({ ...transferData, toAccountNumber: e.target.value })}
                  placeholder="Enter destination account number"
                  required
                />
              </div>
              <div style={styles.inputGroup}>
                <label>Amount</label>
                <input
                  type="number"
                  style={styles.input}
                  value={transferData.amount}
                  onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>
              <div style={styles.inputGroup}>
                <label>Description</label>
                <input
                  type="text"
                  style={styles.input}
                  value={transferData.description}
                  onChange={(e) => setTransferData({ ...transferData, description: e.target.value })}
                />
              </div>
              <button type="submit" style={styles.button}>Transfer</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    padding: '20px',
    backgroundColor: '#1890ff',
    color: 'white',
    borderRadius: '8px',
  },
  logoutBtn: {
    padding: '10px 20px',
    backgroundColor: '#ff4d4f',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  tabs: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap',
  },
  tab: {
    padding: '10px 20px',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  activeTab: {
    padding: '10px 20px',
    backgroundColor: '#1890ff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  content: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  accountList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  accountCard: {
    padding: '20px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    border: '1px solid #ddd',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  form: {
    maxWidth: '400px',
  },
  inputGroup: {
    marginBottom: '15px',
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    marginTop: '5px',
    boxSizing: 'border-box',
  },
  button: {
    padding: '10px 20px',
    backgroundColor: '#1890ff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '20px',
  },
};

export default UserDashboard;
