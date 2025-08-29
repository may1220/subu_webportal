import React, { useEffect, useState } from "react";
import { BasicTable, CopyIconButton, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader} from '../../components';
import { useParams } from "react-router-dom";
import { useTownship, useUser} from "../../features";
import { Box } from '@mui/material'
import TransferDialog from "./_transfer";

const createData = (townships) => {
    return townships.map((township) => ({
          ...township,
          id : <CopyIconButton id={township._id}/>,
    }))
}

const ClusterDetail = () => {
    const { hasPermission } = useUser();
    const { cluster_id } = useParams();
   
    const {
        townships,
        isLoading,
        isError,
        errorMsg,
        currentPage,
        rowsPerPage,
        totalRows,
        searchTerm,
        
        fetchTownshipListByClusterId,
        changeCurrentPage,
        changeRowsPerPage,
        changeSearchTerm,
    } = useTownship();

    const [isTransferDialogOpen, setTransferDialogOpen] = useState(false);
    const [selected, setSelected] = useState('');
    const [refreshFlag, setRefreshFlag] = useState(false);


    const transfer = (val) => {
        if (!hasPermission('transferCluster')) return;
        setSelected(val);
        setTransferDialogOpen(true);
    }


    const columns = [
        { id: 'id', label: 'ID', minWidth: 100 },
        { id: 'region_mm', label: 'Region Name', minWidth: 100 },
        { id: 'mimu_code', label: 'Township Code', minWidth: 100 },
        { id: 'mm_name', label: 'Township Name(MM)', minWidth: 100 },
        { id: 'en_name', label: 'Township Name(EN)', minWidth: 100 },
        {
            id: 'actions', label: 'Action', minWidth: 50, align: 'right', actions: [
                  { tootlTip: 'transfer', onActionClick: (val) => transfer(val), icon: "move_up" }
            ]
         }
    ];
    

    useEffect(() => {
        fetchTownshipListByClusterId(cluster_id);
    }, [currentPage, searchTerm, rowsPerPage, cluster_id, refreshFlag]);

    useEffect(() => {
            changeCurrentPage(0);
    }, []);

    return (
        <>
            <TransferDialog  
                open={isTransferDialogOpen} 
                selected={selected} onClose={() => setTransferDialogOpen(false)}  
                onChangeSuccess={() => setRefreshFlag(!refreshFlag) } 
            />
            <SessionBox >
                <SessionBoxHeader>
                    <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                        <SearchBox
                            placeholder='Search by name, mimui code'
                            sx={{ width: 300 }}
                            changedSearchTerm={changeSearchTerm}
                        />
                    </Box>
                </SessionBoxHeader>

                    <SessionBoxContent>
                                {/* TABLE */}
                                <BasicTable
                                        isError={isError}
                                        isLoading={isLoading}
                                        errorMsg={errorMsg}
                                        onError={() => changeSearchTerm({
                                            key: searchTerm.key ? searchTerm.key : '',
                                            region: searchTerm.region ? searchTerm.region : '',
                                        })}
                                        columnsConfig={columns}
                                        rowData={createData(townships)}
                                        rowsPerPage={rowsPerPage}
                                        page={currentPage}
                                        totalRow={totalRows}
                                        handleChangePage={changeCurrentPage}
                                        handleChangeRowsPerPage={changeRowsPerPage}
                                        handleOnRowClick={() => {}}
                                />
                   </SessionBoxContent>
            </SessionBox>
        </>
    )
}

export default ClusterDetail;