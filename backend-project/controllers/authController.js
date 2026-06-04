const bcrypt = require('bcrypt');
const User = require('../models/User');
const PasswordResetToken = require('../models/PasswordResetToken');

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

exports.signup = async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    // Only a logged-in admin can create an admin account
    const requestedRole = role === 'admin' && req.session?.role === 'admin' ? 'admin' : 'staff';
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({ message: 'Username already exists' });
    }
    const hashedPassword = await hashPassword(password);
    const user = new User({ username, password: hashedPassword, role: requestedRole });
    const saved = await user.save();
    res.status(201).json({ message: 'Account created successfully', user: { username: saved.username, role: saved.role } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    req.session.userId = user._id;
    req.session.username = user.username;
    req.session.role = user.role;
    res.json({ message: 'Login successful', user: { username: user.username, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: 'Logout failed' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logout successful' });
  });
};

exports.me = (req, res) => {
  if (req.session && req.session.userId) {
    return res.json({
      user: {
        username: req.session.username,
        role: req.session.role
      }
    });
  }
  res.status(401).json({ message: 'Not authenticated' });
};

exports.forgotPassword = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) {
      return res.status(400).json({ message: 'Username is required' });
    }
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await PasswordResetToken.deleteMany({ userId: user._id });
    const resetToken = await PasswordResetToken.generateToken(user._id);
    console.log(`\n=== PASSWORD RESET TOKEN for "${username}" ===`);
    console.log(`Token: ${resetToken.token}`);
    console.log(`Expires: ${resetToken.expiresAt}`);
    console.log(`Use: POST /api/auth/reset-password with { token: "${resetToken.token}", newPassword: "..." }\n`);
    res.json({ message: 'Password reset token generated. Check server console for the token.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }
    const resetToken = await PasswordResetToken.findOne({ token });
    if (!resetToken) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }
    if (resetToken.expiresAt < new Date()) {
      await PasswordResetToken.deleteOne({ _id: resetToken._id });
      return res.status(400).json({ message: 'Token has expired' });
    }
    const user = await User.findById(resetToken.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const hashedPassword = await hashPassword(newPassword);
    user.password = hashedPassword;
    await user.save();
    await PasswordResetToken.deleteOne({ _id: resetToken._id });
    res.json({ message: 'Password reset successful. You can now login with your new password.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
