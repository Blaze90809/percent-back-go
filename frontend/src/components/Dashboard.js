import React, { useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  SvgIcon,
  Toolbar,
  Typography,
} from '@mui/material';

const PRIMARY_NAV_ITEMS = [
  { label: 'Input', to: '/dashboard/input' },
  { label: 'Table', to: '/dashboard/table' },
  { label: 'Chart', to: '/dashboard/chart' },
];

const MenuIcon = (props) => (
  <SvgIcon {...props}>
    <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
  </SvgIcon>
);

const CloseIcon = (props) => (
  <SvgIcon {...props}>
    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
  </SvgIcon>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  const handleDrawerClose = () => {
    setMobileOpen(false);
  };

  const handleLogout = () => {
    setMobileOpen(false);
    localStorage.removeItem('token');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <Box sx={{ flexGrow: 1, width: '100%', overflowX: 'clip' }}>
      <AppBar position="static">
        <Toolbar sx={{ gap: { sm: 0.5 } }}>
          <Typography
            variant="h6"
            component="div"
            noWrap
            sx={{ flexGrow: 1, minWidth: 0 }}
          >
            Percent Back
          </Typography>

          {/* Desktop / tablet navigation */}
          <Box
            component="nav"
            aria-label="Primary navigation"
            sx={{
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center',
              gap: 0.5,
              flexShrink: 0,
            }}
          >
            {PRIMARY_NAV_ITEMS.map((item) => (
              <Button
                key={item.to}
                color="inherit"
                component={RouterLink}
                to={item.to}
                aria-current={isActive(item.to) ? 'page' : undefined}
                sx={{
                  minWidth: 'auto',
                  px: { sm: 1, md: 1.5 },
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  bgcolor: isActive(item.to) ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                }}
              >
                {item.label}
              </Button>
            ))}
            <Button
              color="inherit"
              component={RouterLink}
              to="/delete-account"
              aria-current={isActive('/delete-account') ? 'page' : undefined}
              sx={{
                minWidth: 'auto',
                px: { sm: 1, md: 1.5 },
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              Account
            </Button>
            <Button
              color="inherit"
              onClick={handleLogout}
              sx={{
                minWidth: 'auto',
                px: { sm: 1, md: 1.5 },
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              Logout
            </Button>
          </Box>

          {/* Mobile menu button */}
          <IconButton
            color="inherit"
            edge="end"
            size="large"
            aria-label="Open navigation menu"
            aria-controls="mobile-nav-drawer"
            aria-expanded={mobileOpen}
            onClick={handleDrawerToggle}
            sx={{ display: { xs: 'inline-flex', sm: 'none' }, flexShrink: 0 }}
          >
            <MenuIcon aria-hidden="true" />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Mobile slide-out drawer */}
      <Drawer
        id="mobile-nav-drawer"
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 250,
            maxWidth: '80vw',
          },
        }}
      >
        <Box
          component="nav"
          aria-label="Mobile navigation"
          sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              minHeight: 56,
            }}
          >
            <Typography variant="h6" component="div" noWrap>
              Percent Back
            </Typography>
            <IconButton
              aria-label="Close navigation menu"
              onClick={handleDrawerClose}
              edge="end"
            >
              <CloseIcon aria-hidden="true" />
            </IconButton>
          </Box>
          <Divider />
          <List>
            {PRIMARY_NAV_ITEMS.map((item) => (
              <ListItem key={item.to} disablePadding>
                <ListItemButton
                  component={RouterLink}
                  to={item.to}
                  selected={isActive(item.to)}
                  aria-current={isActive(item.to) ? 'page' : undefined}
                  onClick={handleDrawerClose}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton
                component={RouterLink}
                to="/delete-account"
                selected={isActive('/delete-account')}
                aria-current={isActive('/delete-account') ? 'page' : undefined}
                onClick={handleDrawerClose}
              >
                <ListItemText primary="Account" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout}>
                <ListItemText primary="Logout" />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ width: '100%' }}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default Dashboard;
