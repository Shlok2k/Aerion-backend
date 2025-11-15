// Express.js server with one API to send mail using Gmail SMTP
// Install dependencies before running:
// npm install express nodemailer dotenv cors
 
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const dotenv = require('dotenv');


dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());


const swaggerUi = require('swagger-ui-express');
const swaggerJsDoc = require('swagger-jsdoc');

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Solar-X API',
      version: '1.0.0',
    },
  },
  apis: ['./server.js'], // or ['./routes/*.js']
};

const swaggerSpec = swaggerJsDoc(swaggerOptions);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.ADMIN_EMAIL, // admin gmail
    pass: process.env.ADMIN_PASS,  // app password
  },
});

// API: send contact details + feedback
/**
 * @openapi
 * /send-feedback:
 *   post:
 *     summary: Send feedback via email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       200:
 *         description: Feedback sent successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Email sending failed
 */
app.post('/send-feedback', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    const mailOptions = {
      from: email,
      to: process.env.MAIL_SEND_TO,
      subject: `New Contact Message from ${name}`,
      text: `Contact Details:\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\n\nFeedback:\n${message}`,
    };

    await transporter.sendMail(mailOptions);

    res.json({ success: true, msg: 'Feedback sent successfully!' });
  } catch (error) {
    console.error('Error sending mail:', error);
    res.status(500).json({ success: false, error: 'Failed to send email' });
  }
});


// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
