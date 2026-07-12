import { useState } from "react";

import {
  Outlet,
  useLocation,
  useNavigate
} from "react-router";

import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import FolderRoundedIcon from "@mui/icons-material/FolderRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

import { useAuth } from "../context/AuthContext";


const drawerWidth = 250;


const items = [
  {
    label: "Dashboard",
    path: "/",
    icon: <DashboardRoundedIcon />
  },
  {
    label: "Books",
    path: "/books",
    icon: <MenuBookRoundedIcon />
  },
  {
    label: "Categories",
    path: "/categories",
    icon: <FolderRoundedIcon />
  },
  {
    label: "Users",
    path: "/users",
    icon: <PeopleAltRoundedIcon />
  },
  {
    label: "Borrowings",
    path: "/borrowings",
    icon: <AutoStoriesRoundedIcon />
  },
  {
    label: "Mon profil",
    path: "/profile",
    icon: <AccountCircleRoundedIcon />
  }
];


export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const {
    user,
    logout
  } = useAuth();


  const handleLogout = () => {
    logout();

    navigate(
      "/login",
      {
        replace: true
      }
    );
  };


  const drawer = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "primary.main",
        color: "white"
      }}
    >
      <Box
        sx={{
          p: 2.5,
          display: "flex",
          justifyContent: "center"
        }}
      >
        <Box
          component="img"
          src="/dit-logo.png"
          alt="DIT"
          sx={{
            width: "100%",
            maxWidth: 205
          }}
        />
      </Box>

      <Divider
        sx={{
          borderColor: "rgba(255,255,255,.15)"
        }}
      />

      <List
        sx={{
          px: 1.5,
          py: 2
        }}
      >
        {items.map((item) => {
          const active =
            location.pathname === item.path;

          return (
            <ListItemButton
              key={item.path}
              selected={active}
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
              sx={{
                mb: 0.8,
                borderRadius: 2,

                "&.Mui-selected": {
                  bgcolor: "rgba(255,255,255,.14)"
                },

                "&.Mui-selected:hover": {
                  bgcolor: "rgba(255,255,255,.18)"
                },

                "&:hover": {
                  bgcolor: "rgba(255,255,255,.09)"
                }
              }}
            >
              <ListItemIcon
                sx={{
                  color: "white",
                  minWidth: 42
                }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.label}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ mt: "auto" }}>
        <Divider
          sx={{
            borderColor: "rgba(255,255,255,.15)"
          }}
        />

        <List
          sx={{
            px: 1.5,
            py: 1.5
          }}
        >
          <ListItemButton
            onClick={handleLogout}
            sx={{
              borderRadius: 2,

              "&:hover": {
                bgcolor: "rgba(255,255,255,.09)"
              }
            }}
          >
            <ListItemIcon
              sx={{
                color: "white",
                minWidth: 42
              }}
            >
              <LogoutRoundedIcon />
            </ListItemIcon>

            <ListItemText
              primary="Déconnexion"
            />
          </ListItemButton>
        </List>

        <Box
          sx={{
            px: 2.5,
            pb: 2.5,
            opacity: 0.8
          }}
        >
          <Typography variant="caption">
            DIT LIBRARY
          </Typography>

          <Typography
            variant="caption"
            display="block"
          >
            v1.1.0
          </Typography>
        </Box>
      </Box>
    </Box>
  );


  const currentTitle =
    items.find(
      (item) =>
        item.path === location.pathname
    )?.label || "DIT Library";


  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`
    : "A";


  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh"
      }}
    >
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: "1px solid #E4EAF0",

          width: {
            md: `calc(100% - ${drawerWidth}px)`
          },

          ml: {
            md: `${drawerWidth}px`
          }
        }}
      >
        <Toolbar>
          <IconButton
            onClick={() =>
              setMobileOpen(true)
            }
            sx={{
              mr: 1,
              display: {
                md: "none"
              }
            }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            sx={{ flexGrow: 1 }}
          >
            {currentTitle}
          </Typography>

          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: "primary.main"
            }}
          >
            {initials}
          </Avatar>

          <Box
            sx={{
              ml: 1.2,
              display: {
                xs: "none",
                sm: "block"
              }
            }}
          >
            <Typography
              variant="body2"
              fontWeight={700}
            >
              {user
                ? `${user.first_name} ${user.last_name}`
                : "Admin"}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              {user?.role || "Administrateur"}
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{
          width: {
            md: drawerWidth
          },

          flexShrink: {
            md: 0
          }
        }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() =>
            setMobileOpen(false)
          }
          ModalProps={{
            keepMounted: true
          }}
          sx={{
            display: {
              xs: "block",
              md: "none"
            },

            "& .MuiDrawer-paper": {
              width: drawerWidth
            }
          }}
        >
          {drawer}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: {
              xs: "none",
              md: "block"
            },

            "& .MuiDrawer-paper": {
              width: drawerWidth,
              border: 0
            }
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,

          width: {
            md: `calc(100% - ${drawerWidth}px)`
          },

          p: {
            xs: 2,
            sm: 3
          },

          mt: 8
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}