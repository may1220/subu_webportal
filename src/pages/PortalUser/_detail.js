import React, {useEffect, useState} from "react";
import { Box } from "@mui/system";
import { ReadOnlyTextBox, SessionBox, SessionBoxContent, SessionBoxHeader } from "../../components";
import { Button } from "@mui/material";
import {useParams } from "react-router-dom";
import { usePortalUser } from "../../features";
import { useConfirmDialog } from "../../providers";

const RowGridStyle = {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr ',
      gap: '20px',
      alignItems: 'center',
      width: '100%'
}

/**
 * ## Portal user detail dialog
 * @param {Boolean} isOpen if true, dialog is shown
 * @param {Object} portalUser Portal user object to show
 * @param {Function} handleClose Callback function to close the dialog
 * @returns 
 */
const PortalUserDetail = () => {
      const { portaluserid } = useParams();
      const { getPortalUserDetail, activateUser, deactivateUser } = usePortalUser();
      const [portalUser, setPortalUser] = useState(null); 
      const { ConfirmDialog, showConfirmDialog } = useConfirmDialog(); 
      const [refreshFlag, setRefreshFlag] = useState(false);  
      
      useEffect(() => {
            const controller = new AbortController();
            getPortalUserDetail(portaluserid, { signal: controller.signal }).then(data => {
                  setPortalUser(data);
            });

            return () => controller.abort();

      }, [portaluserid, refreshFlag]);

      const handleActivate = () => {
            showConfirmDialog({
                  type: 'success',
                  title: 'Portal User Activation',
                  description: `Are you sure the you want to activate ${portalUser?.name}?`,
                  handleConfirm: async () => {await activateUser(portaluserid); setRefreshFlag(!refreshFlag) }
            })
      }

      const handleDeactivate = () => {
            showConfirmDialog({
                  type: 'error',
                  title: 'Portal User Deactivation',
                  description: `Are you sure the you want to deactivate ${portalUser?.name}?`,
                  handleConfirm: async () => {  await deactivateUser(portaluserid); setRefreshFlag(!refreshFlag) }
            })
      }
      
      const MatTable = [
            ['User name', portalUser?.name ?? '-'],
            ['Email address', portalUser?.username ?? '-'],
            ['Role name', portalUser?.role?.name ?? '-'],
            ['Connected office', portalUser?.office?.en_name ?? '-'],
            ['Created by', portalUser?.created_by ?? '-'],
            ['Created at', portalUser?.created_at ?? '-']
      ];

      return (
           
            portalUser &&
            <SessionBox>
                   <ConfirmDialog />
                   <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center', gap: '20px' }}>
                              </Box>
                              <Box>
                                    {
                                          portalUser?.status == 'active' ? (
                                                <Button variant="contained" color="error"  onClick={()=> handleDeactivate()} >Deactivate</Button>
                                          ) : (
                                                <Button variant="contained" color="success" onClick={()=> handleActivate()}>Activate</Button>
                                          )
                                    }
                                    
                              </Box>
                  </SessionBoxHeader>
                  <SessionBoxContent>
                        <Box sx={RowGridStyle}>
                              {
                                    MatTable.map(row => {
                                          return (
                                                <React.Fragment key={row[0]}>
                                                      <ReadOnlyTextBox label={row[0]} value={row[1]} />
                                                </React.Fragment>
                                          )
                                    })
                              }
                        </Box>
                  </SessionBoxContent>
            </SessionBox>
          
      );
}

export default PortalUserDetail;
