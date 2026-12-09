import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Container, Typography, Box, Card, CardContent, Link, Divider, Button } from '@mui/material';

const PrivacyPolicy = () => {
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  return (
    <Container maxWidth="md">
      <Box sx={{ py: { xs: 3, sm: 4 } }}>
        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Typography component="h1" variant="h4" gutterBottom>
              Privacy Policy
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Effective Date: December 5, 2026 &bull; Percent Back / Nordic Race Track
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>
              1. Information We Collect
            </Typography>
            <Typography variant="body1" paragraph>
              When you create an account and use Percent Back (web or mobile app), we collect only
              the information needed to provide the service:
            </Typography>
            <Box component="ul" sx={{ mt: 0, mb: 2, pl: 3 }}>
              <li>
                <Typography variant="body1">
                  <strong>Account Information:</strong> Your email address and a securely hashed
                  password (using bcrypt).
                </Typography>
              </li>
              <li>
                <Typography variant="body1">
                  <strong>Race Data:</strong> Race entries you choose to log (race name, date,
                  distance, and calculated percent back).
                </Typography>
              </li>
            </Box>

            <Typography variant="h6" gutterBottom>
              2. How We Use Your Information
            </Typography>
            <Typography variant="body1" paragraph>
              We use your data exclusively to authenticate your account, display your race table
              and charts across devices, and send password reset emails when you request one. We do
              not sell your personal data, run third-party ad trackers, or share your race history
              with advertisers.
            </Typography>

            <Typography variant="h6" gutterBottom>
              3. Service Providers &amp; Security
            </Typography>
            <Typography variant="body1" paragraph>
              All network traffic between the app/website and our servers is encrypted in transit
              via HTTPS. Account data is stored in our managed database, and password reset emails
              are delivered via Resend solely when you request a reset link.
            </Typography>

            <Typography variant="h6" gutterBottom>
              4. Data Retention &amp; Account Deletion
            </Typography>
            <Typography variant="body1" paragraph>
              Your data is retained while your account remains active. You may delete individual
              races at any time, or permanently delete your entire account and all associated race
              records immediately from inside the app or on our{' '}
              <Link component={RouterLink} to="/delete-account">
                Delete Account page
              </Link>
              .
            </Typography>

            <Typography variant="h6" gutterBottom>
              5. Contact
            </Typography>
            <Typography variant="body1" paragraph>
              If you have questions about this privacy policy or your data, contact{' '}
              <Link href="mailto:blaze.fugina@gmail.com">blaze.fugina@gmail.com</Link>.
            </Typography>

            <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                component={RouterLink}
                to={isLoggedIn ? '/dashboard/input' : '/login'}
              >
                {isLoggedIn ? 'Back to Dashboard' : 'Back to Login'}
              </Button>
              <Button variant="outlined" color="error" component={RouterLink} to="/delete-account">
                Delete Account
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default PrivacyPolicy;
