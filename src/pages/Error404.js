import { Typography } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";

const Error404 = () => {
      return (
            <>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', width: '100%', height: '100%', mt: 10, mb: 10 }}>
                        <img style={{ width: 300, height: 300 }} alt={'img'} src={'/images/totoro/crying.gif'} />
                        <h1>Oops!</h1>
                        <Typography variant="h1">{`We can't seem to find the page you're looking for.`}</Typography>
                  </Box>
            </>
      )
}

export default Error404;