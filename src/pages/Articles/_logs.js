import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useArticle, useArticleLogs, useDataExport, useUser } from "../../features";
import { Box } from '@mui/system';
import { BasicTable,Dropdown, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, TYDateRangePicker } from "../../components";
import { formatVal } from "../../utils/string";
import userTypes from "../../configs/_user_type";
import dayjs from "dayjs";
import SyncIcon from '@mui/icons-material/Sync';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DownloadIcon from '@mui/icons-material/Download';
import { IconButton, Tooltip, Typography, Button } from '@mui/material';

const ArticleLogs = () => {
    const { hasPermission } = useUser();
    const { moduleParam,  excelFormat, downloadData} = useDataExport();
    const { article_id } = useParams();
    const [refreshFlag, setRefreshFlag] = React.useState(false);
    const [article, setArticle] = useState(null);
    const [status, setStatus] = React.useState({ isLoading: false, message: '', isError: false, isSuccess: false });
    const [paramInfo, setParamInfo] = React.useState({ format: excelFormat.XLSX, fileName: '' });
    const selectedModule = moduleParam.ARTICLE_LOG_LIST;

    const columns = [
        { id: 'type', label: 'Type', minWidth: 100 },
        { id: 'username', label: 'UserName', minWidth: 100 },
        { id: 'committee_name', label: 'Committee', minWidth: 100 },
        { id: 'region_name', label: 'Region', minWidth: 100 },
        { id: 'township_name', label: 'Township', minWidth: 100 },
        { id: 'view', label: 'View', minWidth: 100 },
        { id: 'time', label: 'Time', minWidth: 100 },
    ];
    
    const createData = (logs=[]) => {
        if(logs){
            return logs.map(log => {
                let usertype = "visitor";
                if(log.committee_id) usertype = userTypes.Committee;
                if(log.member_id) usertype = userTypes.Member;
                if(log.shop_id) usertype = userTypes.Shop;
                if(log.portal_user_id) usertype = userTypes.PortalUser;
                
                
                const data = {
                    type: usertype,
                    username: log.username,
                    view: log.count,
                    time: formatVal(log.updated_at, 'date'),
                    committee_name: log.committee_name,
                    region_name: log.region_name,
                    township_name: log.township_name
                }

                return data;
            });
        }
    }

    const { 
        logs,
        currentPage,
        rowsPerPage,
        totalRows,
        isLoading,
        isError,
        errorMessage,
        searchTerm,
        userType,
        start_date,
        end_date,
        
        fetchArticleLogsList, 
        changeCurrentPage,
        changeRowsPerPage,
        changeSearchTerm,
        changeUserType,
        changeStartDate,
        changeEndDate
    } = useArticleLogs();

    const {
        getArticleDetail
    } = useArticle();

    function handleOnChange(x) {
        // 2023-04-20 format 
        if (x) {
                changeStartDate(dayjs(x[0]).format('YYYY-MM-DD'));
                changeEndDate(dayjs(x[1]).format('YYYY-MM-DD'))
                setStatus(prevState => ({...prevState, isLoading: false, isError: false, isSuccess: true, message: ''}));
        } else {
                changeStartDate(null)
                changeEndDate(null)
        }
    }

    const handleUserTypeSelected = (user_type) => {
        //const office = officeMeta.filter(val => val.label == office_name)[0] ?? null;
        changeUserType(user_type);
    }


    function handleOnError() {
        setRefreshFlag(!refreshFlag);
    }

    React.useEffect(() => {
        getArticleDetail(article_id).then(data => {
            setArticle(data);
        });
        fetchArticleLogsList(article_id);
    }, [currentPage, rowsPerPage, refreshFlag, searchTerm, userType, start_date, end_date]);

    const refresh = () => {
        fetchArticleLogsList(article_id);
    }

    const onExport = async () => {
        let file_name = buildFileName();
        try {
            setStatus(prevState => ({ ...prevState, isLoading: true, isError: false, isSuccess: false, message: 'Downloading...' }));
            await downloadData(
                selectedModule, 
                { dateFrom: start_date, dateTo: end_date, member_type: userType, search_term: searchTerm, article_id: article_id }, 
                paramInfo.format, 
                file_name,
            );
            setStatus(prevState => ({ ...prevState, isLoading: false, isError: false, isSuccess: true, message: `Successfully downloaded ${paramInfo.fileName}` }));
        }
        catch(err) {
            setStatus(prevState => ({ ...prevState, isLoading: false, isError: true, isSuccess: false, message: 'Fail to download' }));
        }
    }

    const buildFileName = () => {
        let fileName = '';
        if(selectedModule && paramInfo.format) {
            fileName += selectedModule;
            if(start_date || end_date) {
                fileName += `(${start_date} ~ ${end_date})`;
            }else{
                fileName += dayjs().format('YYYY-MM-DD');
            }
            fileName += `.${paramInfo.format}`;
        }

        setParamInfo(prevState => ({ ...prevState, fileName }));
        return fileName;
    }
    
    return(
         hasPermission('viewAnalyticsLogs') && 
        <SessionBox>
            <SessionBoxHeader>
                <Typography variant="h2">
                    Access Log of {(article) && article.title}
                </Typography>
                <Tooltip title={"Total Views"} arrow placement="top" followCursor>
                    <VisibilityOutlinedIcon  /> &nbsp;
                    {(article) && article.view_count}
                </Tooltip>
            </SessionBoxHeader>
            <SessionBoxHeader>
                <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                    <TYDateRangePicker
                        editable={false}
                        placeholder="Select Date Range"
                        onChange={handleOnChange}
                        style={{ margin: '12px 0px' }}
                    />
                    <Dropdown
                        dataSource={Object.values(userTypes).map(usertype => usertype)}
                        placeholder="Filter By Member Type"
                        selectedOption={handleUserTypeSelected}
                        sx={{ minWidth: '250px' }}
                    />
                    <SearchBox
                        placeholder='Search'
                        changedSearchTerm={changeSearchTerm}
                        sx={{ width: 300 }}
                    />
                </Box>
                <Box >
                    <Tooltip title={'Refresh'}>
                        <IconButton onClick={refresh}><SyncIcon /></IconButton>
                    </Tooltip>
                    <Button 
                        variant="contained" 
                        sx={{p: 4}} 
                        disabled={
                            status.isLoading || 
                            status.isError || 
                            !paramInfo.format 
                        } 
                        onClick={onExport}
                    >
                        <DownloadIcon/> Export File
                    </Button>
                </Box>
            </SessionBoxHeader>
            <SessionBoxContent>
                <BasicTable
                    isError={isError}
                    isLoading={isLoading}
                    errorMsg={errorMessage}
                    columnsConfig={columns}
                    onError={() => handleOnError()}
                    rowData={createData(logs)}
                    rowsPerPage={rowsPerPage}
                    page={currentPage}
                    totalRow={totalRows}
                    handleChangePage={changeCurrentPage}
                    handleChangeRowsPerPage={changeRowsPerPage}
                    handleOnRowClick={() => { }} 
                />
                
            </SessionBoxContent>
        </SessionBox>
    )
}

export default ArticleLogs;